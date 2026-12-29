import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApprovalStatus, UserRole } from '@prisma/client';
import { PitchesRepository } from '../infrastructure/pitches.repository';
import { PitchDomainRules } from '../domain/pitch.rules';
import {
  ApprovePitchDto,
  CreatePitchDto,
  GenerateSlotsDto,
  QueryPitchesDto,
  UpdatePitchDto,
} from './dto/pitch.dto';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';

@Injectable()
export class PitchesService {
  constructor(private readonly pitchesRepository: PitchesRepository) {}

  findPublic(query: QueryPitchesDto) {
    return this.pitchesRepository.findMany({ ...query, onlyApproved: true });
  }

  findForAdmin(query: QueryPitchesDto) {
    return this.pitchesRepository.findMany(query);
  }

  findByOwner(ownerUserId: number) {
    return this.pitchesRepository.findMany({ ownerUserId });
  }

  async findOne(id: number) {
    const pitch = await this.pitchesRepository.findById(id);
    if (!pitch) {
      throw new NotFoundException(`Pitch with ID ${id} not found`);
    }
    return pitch;
  }

  async getAvailability(pitchId: number, dateStr?: string) {
    await this.findOne(pitchId);
    const targetDateStr = dateStr || new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
      throw new BadRequestException('date query parameter must use YYYY-MM-DD format');
    }
    const slotDate = new Date(`${targetDateStr}T00:00:00.000Z`);
    const slots = await this.pitchesRepository.findSlotsForDate(pitchId, slotDate);
    return { pitchId, date: targetDateStr, slots };
  }

  async create(ownerUserId: number, dto: CreatePitchDto) {
    PitchDomainRules.validateOperatingHours(dto.openTime, dto.closeTime);
    const pitch = await this.pitchesRepository.create({
      ownerUserId,
      name: dto.name.trim(),
      city: dto.city.trim(),
      address: dto.address.trim(),
      description: dto.description?.trim(),
      imageUrl: dto.imageUrl?.trim(),
      amenities: dto.amenities ?? [],
      surfaceType: dto.surfaceType,
      pitchSize: dto.pitchSize,
      hourlyPrice: dto.hourlyPrice,
      multiSlotDisc: dto.multiSlotDisc ?? 10,
      monthlyDisc: dto.monthlyDisc ?? 15,
      openTime: dto.openTime,
      closeTime: dto.closeTime,
      licenseNumber: dto.licenseNumber?.trim(),
      approvalStatus: ApprovalStatus.PENDING,
      isActive: true,
    });

    // Automatically generate 30 days of slots for the new pitch
    const today = new Date();
    const descriptors = PitchDomainRules.buildDailySlotDescriptors(
      pitch.id,
      today,
      30,
      pitch.openTime,
      pitch.closeTime,
    );
    await this.pitchesRepository.createSlotsMany(descriptors);

    return pitch;
  }

  async update(id: number, dto: UpdatePitchDto, actor: JwtUser) {
    const pitch = await this.findOne(id);
    if (actor.role !== UserRole.ADMIN && pitch.ownerUserId !== actor.id) {
      throw new ForbiddenException('You can only modify pitches that you own');
    }
    if (dto.openTime || dto.closeTime) {
      PitchDomainRules.validateOperatingHours(
        dto.openTime ?? pitch.openTime,
        dto.closeTime ?? pitch.closeTime,
      );
    }
    return this.pitchesRepository.update(id, {
      ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
      ...(dto.city !== undefined ? { city: dto.city.trim() } : {}),
      ...(dto.address !== undefined ? { address: dto.address.trim() } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
      ...(dto.amenities !== undefined ? { amenities: dto.amenities } : {}),
      ...(dto.surfaceType !== undefined ? { surfaceType: dto.surfaceType } : {}),
      ...(dto.pitchSize !== undefined ? { pitchSize: dto.pitchSize } : {}),
      ...(dto.hourlyPrice !== undefined ? { hourlyPrice: dto.hourlyPrice } : {}),
      ...(dto.multiSlotDisc !== undefined ? { multiSlotDisc: dto.multiSlotDisc } : {}),
      ...(dto.monthlyDisc !== undefined ? { monthlyDisc: dto.monthlyDisc } : {}),
      ...(dto.openTime !== undefined ? { openTime: dto.openTime } : {}),
      ...(dto.closeTime !== undefined ? { closeTime: dto.closeTime } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    });
  }

  async approve(id: number, dto: ApprovePitchDto) {
    const pitch = await this.findOne(id);
    const updated = await this.pitchesRepository.update(id, {
      approvalStatus: dto.approvalStatus,
    });
    if (dto.approvalStatus === ApprovalStatus.APPROVED) {
      const descriptors = PitchDomainRules.buildDailySlotDescriptors(
        pitch.id,
        new Date(),
        35,
        pitch.openTime,
        pitch.closeTime,
      );
      await this.pitchesRepository.createSlotsMany(descriptors);
    }
    return updated;
  }

  async generateSlots(id: number, dto: GenerateSlotsDto, actor: JwtUser) {
    const pitch = await this.findOne(id);
    if (actor.role !== UserRole.ADMIN && pitch.ownerUserId !== actor.id) {
      throw new ForbiddenException('You can only generate slots for your own pitches');
    }
    const startDate = new Date(`${dto.startDate}T00:00:00.000Z`);
    const descriptors = PitchDomainRules.buildDailySlotDescriptors(
      pitch.id,
      startDate,
      dto.days,
      pitch.openTime,
      pitch.closeTime,
    );
    const result = await this.pitchesRepository.createSlotsMany(descriptors);
    return { pitchId: pitch.id, createdCount: result.count };
  }

  async remove(id: number, actor: JwtUser) {
    const pitch = await this.findOne(id);
    if (actor.role !== UserRole.ADMIN && pitch.ownerUserId !== actor.id) {
      throw new ForbiddenException('You can only delete pitches that you own');
    }
    await this.pitchesRepository.delete(id);
    return { message: 'Pitch deleted successfully' };
  }
}
