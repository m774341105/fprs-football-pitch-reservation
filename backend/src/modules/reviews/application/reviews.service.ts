import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../../../common/infrastructure/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  findByPitch(pitchId: number) {
    return this.prisma.review.findMany({
      where: { pitchId },
      include: { player: { select: { id: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(playerUserId: number, dto: CreateReviewDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
      include: { review: true },
    });

    if (!booking) {
      throw new NotFoundException(`Booking ${dto.bookingId} not found`);
    }
    if (booking.userId !== playerUserId) {
      throw new ForbiddenException('You can only review your own bookings');
    }
    if (booking.bookingStatus !== BookingStatus.COMPLETED && booking.bookingStatus !== BookingStatus.CONFIRMED) {
      throw new BadRequestException('Only completed or confirmed bookings can be reviewed');
    }
    if (booking.review) {
      throw new ConflictException('A review has already been submitted for this booking');
    }

    return this.prisma.review.create({
      data: {
        bookingId: booking.id,
        playerUserId,
        pitchId: booking.pitchId,
        rating: dto.rating,
        comment: dto.comment?.trim(),
      },
      include: { player: { select: { id: true, fullName: true } } },
    });
  }
}
