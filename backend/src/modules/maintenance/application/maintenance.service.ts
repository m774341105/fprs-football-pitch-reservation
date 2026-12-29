import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { MaintenanceStatus, SlotStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../../../common/infrastructure/prisma.service';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';

@Injectable()
export class MaintenanceService {
  constructor(private readonly prisma: PrismaService) {}

  async findByPitch(pitchId: number, actor: JwtUser) {
    const pitch = await this.prisma.pitch.findUnique({ where: { id: pitchId } });
    if (!pitch) throw new NotFoundException(`Pitch ${pitchId} not found`);
    if (actor.role !== UserRole.ADMIN && pitch.ownerUserId !== actor.id) {
      throw new ForbiddenException('You can only view maintenance for your own pitches');
    }
    return this.prisma.maintenance.findMany({
      where: { pitchId },
      orderBy: { startDatetime: 'desc' },
    });
  }

  /**
   * FR-11 / UC-08: Schedule pitch maintenance blackout window.
   * Rejects if any confirmed/recurring/offline booking overlaps the window.
   */
  async schedule(dto: CreateMaintenanceDto, actor: JwtUser) {
    const start = new Date(dto.startDatetime);
    const end = new Date(dto.endDatetime);
    if (end <= start) {
      throw new BadRequestException('endDatetime must be after startDatetime');
    }

    const pitch = await this.prisma.pitch.findUnique({ where: { id: dto.pitchId } });
    if (!pitch) throw new NotFoundException(`Pitch ${dto.pitchId} not found`);
    if (actor.role !== UserRole.ADMIN && pitch.ownerUserId !== actor.id) {
      throw new ForbiddenException('You can only schedule maintenance for your own pitches');
    }

    const startDateOnly = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
    const endDateOnly = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));

    return this.prisma.$transaction(async (tx) => {
      const candidateSlots = await tx.timeSlot.findMany({
        where: {
          pitchId: dto.pitchId,
          slotDate: { gte: startDateOnly, lte: endDateOnly },
        },
      });

      const overlappingSlots = candidateSlots.filter((slot) => {
        const [h, m] = slot.startTime.split(':').map(Number);
        const slotStart = new Date(slot.slotDate);
        slotStart.setUTCHours(h, m, 0, 0);
        const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000);
        return slotStart < end && slotEnd > start;
      });

      const conflictingSlots = overlappingSlots.filter(
        (s) =>
          s.status === SlotStatus.BOOKED ||
          s.status === SlotStatus.SUBSCRIPTION ||
          s.status === SlotStatus.OFFLINE_BOOKED ||
          s.status === SlotStatus.LOCKED,
      );

      if (conflictingSlots.length > 0) {
        throw new ConflictException(
          `Cannot schedule maintenance: ${conflictingSlots.length} active booking(s) exist in this window. Cancel and refund affected bookings first.`,
        );
      }

      if (overlappingSlots.length > 0) {
        await tx.timeSlot.updateMany({
          where: { id: { in: overlappingSlots.map((s) => s.id) } },
          data: { status: SlotStatus.MAINTENANCE },
        });
      }

      const maintenance = await tx.maintenance.create({
        data: {
          pitchId: dto.pitchId,
          createdByUserId: actor.id,
          startDatetime: start,
          endDatetime: end,
          maintenanceReason: dto.maintenanceReason.trim(),
          status: MaintenanceStatus.SCHEDULED,
        },
      });

      return { maintenance, blockedSlotsCount: overlappingSlots.length };
    });
  }

  async cancel(id: number, actor: JwtUser) {
    const maintenance = await this.prisma.maintenance.findUnique({
      where: { id },
      include: { pitch: true },
    });
    if (!maintenance) throw new NotFoundException(`Maintenance record ${id} not found`);
    if (actor.role !== UserRole.ADMIN && maintenance.pitch.ownerUserId !== actor.id) {
      throw new ForbiddenException('You can only cancel maintenance for your own pitches');
    }

    const startDateOnly = new Date(Date.UTC(
      maintenance.startDatetime.getUTCFullYear(),
      maintenance.startDatetime.getUTCMonth(),
      maintenance.startDatetime.getUTCDate(),
    ));
    const endDateOnly = new Date(Date.UTC(
      maintenance.endDatetime.getUTCFullYear(),
      maintenance.endDatetime.getUTCMonth(),
      maintenance.endDatetime.getUTCDate(),
    ));

    return this.prisma.$transaction(async (tx) => {
      const slots = await tx.timeSlot.findMany({
        where: {
          pitchId: maintenance.pitchId,
          status: SlotStatus.MAINTENANCE,
          slotDate: { gte: startDateOnly, lte: endDateOnly },
        },
      });

      const slotIdsToFree = slots
        .filter((slot) => {
          const [h, m] = slot.startTime.split(':').map(Number);
          const slotStart = new Date(slot.slotDate);
          slotStart.setUTCHours(h, m, 0, 0);
          const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000);
          return slotStart < maintenance.endDatetime && slotEnd > maintenance.startDatetime;
        })
        .map((s) => s.id);

      if (slotIdsToFree.length > 0) {
        await tx.timeSlot.updateMany({
          where: { id: { in: slotIdsToFree } },
          data: { status: SlotStatus.AVAILABLE },
        });
      }

      const updated = await tx.maintenance.update({
        where: { id },
        data: { status: MaintenanceStatus.CANCELLED },
      });

      return { maintenance: updated, releasedSlotsCount: slotIdsToFree.length };
    });
  }
}
