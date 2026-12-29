import { Injectable } from '@nestjs/common';
import { ApprovalStatus, Prisma, SlotStatus } from '@prisma/client';
import { PrismaService } from '../../../common/infrastructure/prisma.service';
import { QueryPitchesDto } from '../application/dto/pitch.dto';

@Injectable()
export class PitchesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(filters: QueryPitchesDto & { ownerUserId?: number; onlyApproved?: boolean }) {
    const where: Prisma.PitchWhereInput = {};
    if (filters.onlyApproved) {
      where.approvalStatus = ApprovalStatus.APPROVED;
      where.isActive = true;
    } else if (filters.approvalStatus) {
      where.approvalStatus = filters.approvalStatus;
    }
    if (filters.ownerUserId) where.ownerUserId = filters.ownerUserId;
    if (filters.city) where.city = { equals: filters.city, mode: 'insensitive' };
    if (filters.surfaceType) where.surfaceType = filters.surfaceType;
    if (filters.pitchSize) where.pitchSize = filters.pitchSize;
    if (filters.maxPrice !== undefined) where.hourlyPrice = { lte: filters.maxPrice };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { city: { contains: filters.search, mode: 'insensitive' } },
        { address: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const pitches = await this.prisma.pitch.findMany({
      where,
      include: {
        owner: { select: { id: true, fullName: true, phone: true } },
        reviews: { select: { rating: true } },
        _count: { select: { bookings: true, reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return pitches.map((p) => {
      const avgRating =
        p.reviews.length > 0
          ? Number((p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length).toFixed(1))
          : 0;
      const { reviews: _reviews, ...rest } = p;
      return { ...rest, averageRating: avgRating };
    });
  }

  async findById(id: number) {
    const pitch = await this.prisma.pitch.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, fullName: true, phone: true } },
        reviews: {
          include: { player: { select: { id: true, fullName: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!pitch) return null;
    const avgRating =
      pitch.reviews.length > 0
        ? Number((pitch.reviews.reduce((sum, r) => sum + r.rating, 0) / pitch.reviews.length).toFixed(1))
        : 0;
    return { ...pitch, averageRating: avgRating };
  }

  create(data: Prisma.PitchUncheckedCreateInput) {
    return this.prisma.pitch.create({ data });
  }

  update(id: number, data: Prisma.PitchUpdateInput) {
    return this.prisma.pitch.update({ where: { id }, data });
  }

  delete(id: number) {
    return this.prisma.pitch.delete({ where: { id } });
  }

  async releaseExpiredLocks(pitchId?: number): Promise<number> {
    const now = new Date();
    const expiredSlots = await this.prisma.timeSlot.findMany({
      where: {
        ...(pitchId ? { pitchId } : {}),
        status: SlotStatus.LOCKED,
        lockExpiresAt: { lt: now },
      },
      select: { id: true },
    });

    if (expiredSlots.length === 0) return 0;
    const slotIds = expiredSlots.map((s) => s.id);

    await this.prisma.$transaction(async (tx) => {
      await tx.timeSlot.updateMany({
        where: { id: { in: slotIds }, status: SlotStatus.LOCKED },
        data: { status: SlotStatus.AVAILABLE, lockExpiresAt: null, lockedByUserId: null },
      });
      await tx.booking.updateMany({
        where: {
          bookingStatus: 'PENDING',
          bookingSlots: { some: { slotId: { in: slotIds } } },
        },
        data: { bookingStatus: 'CANCELLED', cancellationReason: 'Payment hold expired (5 minutes)' },
      });
    });

    return slotIds.length;
  }

  async findSlotsForDate(pitchId: number, slotDate: Date) {
    await this.releaseExpiredLocks(pitchId);
    return this.prisma.timeSlot.findMany({
      where: { pitchId, slotDate },
      orderBy: { startTime: 'asc' },
    });
  }

  createSlotsMany(
    slots: Array<{ pitchId: number; slotDate: Date; startTime: string; endTime: string }>,
  ) {
    return this.prisma.timeSlot.createMany({
      data: slots.map((s) => ({ ...s, status: SlotStatus.AVAILABLE })),
      skipDuplicates: true,
    });
  }
}
