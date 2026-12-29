import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  ApprovalStatus,
  BookingStatus,
  BookingType,
  CheckInStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentType,
  Prisma,
  SlotStatus,
  SubscriptionStatus,
  TicketStatus,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../../../common/infrastructure/prisma.service';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';
import { BookingDomainRules } from '../domain/booking.rules';
import {
  CancelBookingDto,
  CheckInQrDto,
  ConfirmPaymentDto,
  CreateOfflineBookingDto,
  CreateRecurringBookingDto,
  LockSlotsDto,
} from './dto/booking.dto';

const WEEKDAY_NAMES = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);
  private readonly lockMinutes: number;
  private readonly qrSecret: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.lockMinutes = Number(this.configService.get<string>('SLOT_LOCK_MINUTES') || 5);
    this.qrSecret = this.configService.get<string>('QR_HMAC_SECRET') || 'fprs-dev-qr-secret';
  }

  /**
   * Background scheduler (FR-04 & FR-09):
   * 1. Releases expired 5-minute temporary locks atomically.
   * 2. Auto-completes and soft-archives bookings whose match end time has passed.
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async runScheduledMaintenanceJobs() {
    try {
      await this.releaseExpiredLocks();
      await this.autoCompleteEndedBookings();
    } catch (err) {
      this.logger.warn(`Scheduled booking job skipped: ${(err as Error).message}`);
    }
  }

  async releaseExpiredLocks(): Promise<number> {
    const now = new Date();
    const expired = await this.prisma.timeSlot.findMany({
      where: { status: SlotStatus.LOCKED, lockExpiresAt: { lt: now } },
      select: { id: true },
    });
    if (expired.length === 0) return 0;

    const ids = expired.map((e) => e.id);
    await this.prisma.$transaction(async (tx) => {
      await tx.timeSlot.updateMany({
        where: { id: { in: ids }, status: SlotStatus.LOCKED },
        data: { status: SlotStatus.AVAILABLE, lockExpiresAt: null, lockedByUserId: null },
      });
      await tx.booking.updateMany({
        where: {
          bookingStatus: BookingStatus.PENDING,
          bookingSlots: { some: { slotId: { in: ids } } },
        },
        data: {
          bookingStatus: BookingStatus.CANCELLED,
          cancellationReason: 'Temporary 5-minute payment lock expired',
          isArchived: true,
          archivedAt: now,
        },
      });
    });

    return ids.length;
  }

  /**
   * FR-09: Auto-Completion & Soft Archiving (never deletes historical records).
   */
  async autoCompleteEndedBookings(): Promise<number> {
    const now = new Date();
    const activeBookings = await this.prisma.booking.findMany({
      where: {
        bookingStatus: { in: [BookingStatus.CONFIRMED, BookingStatus.IN_PLAY] },
        isArchived: false,
      },
      include: { bookingSlots: { include: { slot: true } } },
    });

    const completedIds: number[] = [];
    for (const booking of activeBookings) {
      if (booking.bookingSlots.length === 0) continue;
      const latestEnd = booking.bookingSlots
        .map((bs) => {
          const [h, m] = bs.slot.endTime.split(':').map(Number);
          const d = new Date(bs.slot.slotDate);
          d.setUTCHours(h, m, 0, 0);
          return d;
        })
        .sort((a, b) => b.getTime() - a.getTime())[0];

      if (latestEnd && latestEnd < now) {
        completedIds.push(booking.id);
      }
    }

    if (completedIds.length > 0) {
      await this.prisma.booking.updateMany({
        where: { id: { in: completedIds } },
        data: {
          bookingStatus: BookingStatus.COMPLETED,
          isArchived: true,
          archivedAt: now,
        },
      });
    }
    return completedIds.length;
  }

  /**
   * TX-01 (FR-04): Multi-Slot Atomic Concurrency Hold & Lock (5 minutes / 300s).
   * Uses PostgreSQL REPEATABLE READ + SELECT ... FOR UPDATE row locking.
   */
  async lockMultiSlots(userId: number, dto: LockSlotsDto) {
    const uniqueSlotIds = Array.from(new Set(dto.slotIds)).sort((a, b) => a - b);
    const pitch = await this.prisma.pitch.findUnique({ where: { id: dto.pitchId } });
    if (!pitch || pitch.approvalStatus !== ApprovalStatus.APPROVED || !pitch.isActive) {
      throw new NotFoundException('Approved active pitch not found');
    }

    const now = new Date();
    const lockExpiresAt = new Date(now.getTime() + this.lockMinutes * 60 * 1000);

    return this.prisma.$transaction(
      async (tx) => {
        // Row-level pessimistic lock matching TX-01 SQL specification
        const lockedRows = await tx.$queryRaw<
          Array<{
            slot_id: number;
            pitch_id: number;
            slot_date: Date;
            start_time: string;
            end_time: string;
            status: SlotStatus;
            lock_expires_at: Date | null;
          }>
        >(Prisma.sql`
          SELECT slot_id, pitch_id, slot_date, start_time, end_time, status, lock_expires_at
          FROM time_slots
          WHERE slot_id IN (${Prisma.join(uniqueSlotIds)})
          FOR UPDATE
        `);

        if (lockedRows.length !== uniqueSlotIds.length) {
          throw new NotFoundException('One or more selected time slots do not exist');
        }

        const normalizedSlots = lockedRows.map((r) => ({
          id: r.slot_id,
          pitchId: r.pitch_id,
          slotDate: new Date(r.slot_date),
          startTime: r.start_time,
          endTime: r.end_time,
          status: r.status,
          lockExpiresAt: r.lock_expires_at,
        }));

        if (normalizedSlots.some((s) => s.pitchId !== dto.pitchId)) {
          throw new BadRequestException('Selected slots do not belong to the requested pitch');
        }

        BookingDomainRules.validateConsecutiveSlots(normalizedSlots);

        const unavailable = normalizedSlots.filter(
          (s) =>
            s.status !== SlotStatus.AVAILABLE &&
            !(s.status === SlotStatus.LOCKED && s.lockExpiresAt && s.lockExpiresAt < now),
        );

        if (unavailable.length > 0) {
          throw new ConflictException(
            'One or more selected time slots are no longer available. Please refresh the schedule.',
          );
        }

        // Atomically lock all selected slots together (All-or-Nothing)
        await tx.timeSlot.updateMany({
          where: { id: { in: uniqueSlotIds } },
          data: {
            status: SlotStatus.LOCKED,
            lockExpiresAt,
            lockedByUserId: userId,
          },
        });

        const pricing = BookingDomainRules.calculateMultiSlotPrice(
          Number(pitch.hourlyPrice),
          uniqueSlotIds.length,
          Number(pitch.multiSlotDisc),
        );

        const bookingCode = BookingDomainRules.generateBookingCode();
        const booking = await tx.booking.create({
          data: {
            bookingCode,
            userId,
            pitchId: pitch.id,
            bookingType: BookingType.ONLINE,
            totalAmount: pricing.totalAmount,
            paidAmount: 0,
            remainingAmount: pricing.totalAmount,
            bookingStatus: BookingStatus.PENDING,
            bookingSlots: {
              create: uniqueSlotIds.map((slotId) => ({
                slotId,
                slotPriceApplied: pricing.effectiveUnitPrice,
              })),
            },
          },
          include: {
            pitch: { select: { id: true, name: true, city: true, address: true } },
            bookingSlots: { include: { slot: true } },
          },
        });

        return {
          booking,
          pricing,
          lockExpiresAt,
          countdownSeconds: this.lockMinutes * 60,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  /**
   * Release a pending lock manually when the player abandons checkout before payment.
   */
  async releaseLock(bookingId: number, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { bookingSlots: true },
      });
      if (!booking) throw new NotFoundException(`Booking ${bookingId} not found`);
      if (booking.userId !== userId) throw new ForbiddenException('Not your booking');
      if (booking.bookingStatus !== BookingStatus.PENDING) {
        throw new BadRequestException('Only PENDING locked bookings can be released');
      }

      const slotIds = booking.bookingSlots.map((bs) => bs.slotId);
      await tx.timeSlot.updateMany({
        where: { id: { in: slotIds }, status: SlotStatus.LOCKED },
        data: { status: SlotStatus.AVAILABLE, lockExpiresAt: null, lockedByUserId: null },
      });

      await tx.booking.update({
        where: { id: bookingId },
        data: {
          bookingStatus: BookingStatus.CANCELLED,
          cancellationReason: 'Released by player prior to payment',
          isArchived: true,
          archivedAt: new Date(),
        },
      });

      return { message: 'Temporary slot lock released immediately', releasedSlotIds: slotIds };
    });
  }

  /**
   * TX-02 (FR-06): Confirm Payment & Issue Encrypted HMAC-SHA256 QR Match Pass.
   */
  async confirmPayment(bookingId: number, userId: number, dto: ConfirmPaymentDto) {
    const now = new Date();

    return this.prisma.$transaction(
      async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: {
            bookingSlots: { include: { slot: true } },
            pitch: { select: { id: true, name: true, city: true, address: true } },
          },
        });

        if (!booking) throw new NotFoundException(`Booking ${bookingId} not found`);
        if (booking.userId !== userId) throw new ForbiddenException('You can only pay for your own booking');
        if (booking.bookingStatus !== BookingStatus.PENDING) {
          throw new BadRequestException(`Booking cannot be paid in status ${booking.bookingStatus}`);
        }

        const expired = booking.bookingSlots.some(
          (bs) => !bs.slot.lockExpiresAt || bs.slot.lockExpiresAt < now,
        );
        if (expired) {
          const slotIds = booking.bookingSlots.map((bs) => bs.slotId);
          await tx.timeSlot.updateMany({
            where: { id: { in: slotIds }, status: SlotStatus.LOCKED },
            data: { status: SlotStatus.AVAILABLE, lockExpiresAt: null, lockedByUserId: null },
          });
          await tx.booking.update({
            where: { id: booking.id },
            data: {
              bookingStatus: BookingStatus.CANCELLED,
              cancellationReason: '5-minute payment window expired',
              isArchived: true,
              archivedAt: now,
            },
          });
          throw new ConflictException('Payment lock expired (5 minutes). All slots have been released.');
        }

        const slotIds = booking.bookingSlots.map((bs) => bs.slotId);
        const total = Number(booking.totalAmount);

        const payment = await tx.payment.create({
          data: {
            bookingId: booking.id,
            paymentMethod: dto.paymentMethod,
            amount: total,
            paymentType: PaymentType.FULL,
            providerReference: dto.providerReference || `${dto.paymentMethod}-${Date.now()}`,
            transactionReference: BookingDomainRules.generateTransactionReference(booking.bookingCode),
            status: PaymentStatus.PAID,
            paidAt: now,
          },
        });

        await tx.timeSlot.updateMany({
          where: { id: { in: slotIds } },
          data: { status: SlotStatus.BOOKED, lockExpiresAt: null },
        });

        const qrTokenEncrypted = BookingDomainRules.signQrToken(booking.bookingCode, this.qrSecret);
        const matchPass = await tx.matchPass.create({
          data: {
            bookingId: booking.id,
            qrTokenEncrypted,
            status: TicketStatus.ACTIVE,
            checkInStatus: CheckInStatus.PENDING,
          },
        });

        const confirmedBooking = await tx.booking.update({
          where: { id: booking.id },
          data: {
            bookingStatus: BookingStatus.CONFIRMED,
            paidAmount: total,
            remainingAmount: 0,
          },
          include: {
            pitch: { select: { id: true, name: true, city: true, address: true } },
            bookingSlots: { include: { slot: true } },
            payments: true,
            matchPass: true,
          },
        });

        return { booking: confirmedBooking, payment, matchPass };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  /**
   * TX-03 (FR-05): Weekly Recurring Booking Subscription (4 consecutive weeks locked atomically).
   * Uses SERIALIZABLE isolation level to guarantee zero weekly conflicts.
   */
  async createRecurringSubscription(userId: number, dto: CreateRecurringBookingDto) {
    const weeksCount = dto.weeksCount ?? 4;
    const pitch = await this.prisma.pitch.findUnique({ where: { id: dto.pitchId } });
    if (!pitch || pitch.approvalStatus !== ApprovalStatus.APPROVED || !pitch.isActive) {
      throw new NotFoundException('Approved active pitch not found');
    }

    const startHour = parseInt(dto.startTime.slice(0, 2), 10);
    const endTime = `${String(startHour + 1).padStart(2, '0')}:00`;
    const firstDate = new Date(`${dto.startDate}T00:00:00.000Z`);
    const dayOfWeek = WEEKDAY_NAMES[firstDate.getUTCDay()];

    const targetDates: Date[] = [];
    for (let w = 0; w < weeksCount; w++) {
      const d = new Date(firstDate);
      d.setUTCDate(firstDate.getUTCDate() + w * 7);
      targetDates.push(d);
    }

    return this.prisma.$transaction(
      async (tx) => {
        const slots = await tx.timeSlot.findMany({
          where: {
            pitchId: pitch.id,
            slotDate: { in: targetDates },
            startTime: dto.startTime,
          },
          orderBy: { slotDate: 'asc' },
        });

        if (slots.length < weeksCount) {
          throw new BadRequestException(
            'Time slots have not been generated yet for all requested weeks on this pitch',
          );
        }

        const conflicted = slots.filter((s) => s.status !== SlotStatus.AVAILABLE);
        if (conflicted.length > 0) {
          const conflictDates = conflicted.map((c) => c.slotDate.toISOString().slice(0, 10)).join(', ');
          throw new ConflictException(
            `Weekly recurring conflict detected on date(s): ${conflictDates}. Please pick another slot.`,
          );
        }

        const pricing = BookingDomainRules.calculateRecurringPrice(
          Number(pitch.hourlyPrice),
          weeksCount,
          Number(pitch.monthlyDisc),
        );

        const subscription = await tx.recurringSub.create({
          data: {
            userId,
            teamId: dto.teamId ?? null,
            pitchId: pitch.id,
            dayOfWeek,
            startTime: dto.startTime,
            endTime,
            startDate: firstDate,
            weeksCount,
            discountPercentage: pricing.discountPercentage,
            status: SubscriptionStatus.ACTIVE,
          },
        });

        const slotIds = slots.map((s) => s.id);
        await tx.timeSlot.updateMany({
          where: { id: { in: slotIds } },
          data: { status: SlotStatus.SUBSCRIPTION, lockExpiresAt: null },
        });

        const now = new Date();
        const bookings = [];
        for (const slot of slots) {
          const bookingCode = BookingDomainRules.generateBookingCode();
          const qrTokenEncrypted = BookingDomainRules.signQrToken(bookingCode, this.qrSecret);
          const created = await tx.booking.create({
            data: {
              bookingCode,
              userId,
              pitchId: pitch.id,
              subscriptionId: subscription.id,
              bookingType: BookingType.RECURRING,
              totalAmount: pricing.effectiveUnitPrice,
              paidAmount: pricing.effectiveUnitPrice,
              remainingAmount: 0,
              bookingStatus: BookingStatus.CONFIRMED,
              bookingSlots: {
                create: [{ slotId: slot.id, slotPriceApplied: pricing.effectiveUnitPrice }],
              },
              payments: {
                create: [
                  {
                    paymentMethod: dto.paymentMethod,
                    amount: pricing.effectiveUnitPrice,
                    paymentType: PaymentType.FULL,
                    providerReference: `SUB-${subscription.id}-${slot.id}`,
                    transactionReference: BookingDomainRules.generateTransactionReference(bookingCode),
                    status: PaymentStatus.PAID,
                    paidAt: now,
                  },
                ],
              },
              matchPass: {
                create: {
                  qrTokenEncrypted,
                  status: TicketStatus.ACTIVE,
                  checkInStatus: CheckInStatus.PENDING,
                },
              },
            },
            include: {
              bookingSlots: { include: { slot: true } },
              matchPass: true,
            },
          });
          bookings.push(created);
        }

        return { subscription, pricing, bookings };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  /**
   * TX-04 (FR-08 / UC-03): Pitch Owner Direct Offline / Phone Booking.
   * Immediately blocks slot from public online app within a single ACID transaction.
   */
  async createOfflineBooking(actor: JwtUser, dto: CreateOfflineBookingDto) {
    const pitch = await this.prisma.pitch.findUnique({ where: { id: dto.pitchId } });
    if (!pitch) throw new NotFoundException(`Pitch ${dto.pitchId} not found`);
    if (actor.role !== UserRole.ADMIN && pitch.ownerUserId !== actor.id) {
      throw new ForbiddenException('You can only record offline bookings for your own pitches');
    }

    const uniqueSlotIds = Array.from(new Set(dto.slotIds)).sort((a, b) => a - b);
    const now = new Date();

    return this.prisma.$transaction(
      async (tx) => {
        const lockedRows = await tx.$queryRaw<
          Array<{
            slot_id: number;
            pitch_id: number;
            slot_date: Date;
            start_time: string;
            end_time: string;
            status: SlotStatus;
          }>
        >(Prisma.sql`
          SELECT slot_id, pitch_id, slot_date, start_time, end_time, status
          FROM time_slots
          WHERE slot_id IN (${Prisma.join(uniqueSlotIds)})
          FOR UPDATE
        `);

        if (lockedRows.length !== uniqueSlotIds.length) {
          throw new NotFoundException('One or more selected slots do not exist');
        }

        const unavailable = lockedRows.filter(
          (r) => r.pitch_id !== dto.pitchId || r.status !== SlotStatus.AVAILABLE,
        );
        if (unavailable.length > 0) {
          throw new ConflictException(
            'Slot was already booked online or is unavailable. Choose an adjacent available hour.',
          );
        }

        await tx.timeSlot.updateMany({
          where: { id: { in: uniqueSlotIds } },
          data: { status: SlotStatus.OFFLINE_BOOKED, lockExpiresAt: null },
        });

        const totalAmount = Number((Number(pitch.hourlyPrice) * uniqueSlotIds.length).toFixed(2));
        if (dto.depositAmount > totalAmount) {
          throw new BadRequestException('Deposit amount cannot exceed total booking amount');
        }

        const remainingAmount = Number((totalAmount - dto.depositAmount).toFixed(2));
        const bookingCode = BookingDomainRules.generateBookingCode();

        const booking = await tx.booking.create({
          data: {
            bookingCode,
            userId: null,
            pitchId: pitch.id,
            bookingType: BookingType.OFFLINE,
            totalAmount,
            paidAmount: dto.depositAmount,
            remainingAmount,
            bookingStatus: BookingStatus.CONFIRMED,
            offlineCustomerName: dto.customerName.trim(),
            offlineCustomerPhone: dto.customerPhone.trim(),
            bookingSlots: {
              create: uniqueSlotIds.map((slotId) => ({
                slotId,
                slotPriceApplied: Number(pitch.hourlyPrice),
              })),
            },
            ...(dto.depositAmount > 0
              ? {
                  payments: {
                    create: [
                      {
                        paymentMethod: PaymentMethod.CASH,
                        amount: dto.depositAmount,
                        paymentType:
                          remainingAmount === 0 ? PaymentType.FULL : PaymentType.DEPOSIT,
                        providerReference: 'OFFLINE-CASH',
                        transactionReference:
                          BookingDomainRules.generateTransactionReference(bookingCode),
                        status: PaymentStatus.PAID,
                        paidAt: now,
                      },
                    ],
                  },
                }
              : {}),
          },
          include: {
            pitch: { select: { id: true, name: true, city: true } },
            bookingSlots: { include: { slot: true } },
            payments: true,
          },
        });

        return booking;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  /**
   * TX-05 (FR-10 / UC-07): Booking Cancellation, Automatic Refund Policy & Soft Archiving.
   */
  async cancelBooking(bookingId: number, actor: JwtUser, dto: CancelBookingDto) {
    const now = new Date();

    return this.prisma.$transaction(
      async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: {
            pitch: true,
            bookingSlots: { include: { slot: true } },
            payments: true,
            matchPass: true,
          },
        });

        if (!booking) throw new NotFoundException(`Booking ${bookingId} not found`);

        const isPlayerOwner = booking.userId === actor.id;
        const isPitchOwner = actor.role === UserRole.OWNER && booking.pitch.ownerUserId === actor.id;
        const isAdmin = actor.role === UserRole.ADMIN;

        if (!isPlayerOwner && !isPitchOwner && !isAdmin) {
          throw new ForbiddenException('You are not authorized to cancel this booking');
        }

        if (
          booking.bookingStatus === BookingStatus.CANCELLED ||
          booking.bookingStatus === BookingStatus.COMPLETED
        ) {
          throw new BadRequestException(`Booking is already ${booking.bookingStatus}`);
        }

        // Determine earliest slot match start timestamp
        const earliestStart = booking.bookingSlots
          .map((bs) => {
            const [h, m] = bs.slot.startTime.split(':').map(Number);
            const d = new Date(bs.slot.slotDate);
            d.setUTCHours(h, m, 0, 0);
            return d;
          })
          .sort((a, b) => a.getTime() - b.getTime())[0];

        // Owner/Admin initiated cancellation always gives 100% refund; Player follows policy
        const refund =
          isPitchOwner || isAdmin
            ? {
                hoursUntilMatch: 999,
                refundPercentage: 100 as const,
                refundAmount: Number(booking.paidAmount),
              }
            : BookingDomainRules.calculateRefund(
                Number(booking.paidAmount),
                earliestStart || now,
                now,
              );

        const slotIds = booking.bookingSlots.map((bs) => bs.slotId);
        if (slotIds.length > 0) {
          await tx.timeSlot.updateMany({
            where: { id: { in: slotIds } },
            data: { status: SlotStatus.AVAILABLE, lockExpiresAt: null, lockedByUserId: null },
          });
        }

        if (booking.matchPass) {
          await tx.matchPass.update({
            where: { id: booking.matchPass.id },
            data: { status: TicketStatus.CANCELLED },
          });
        }

        if (refund.refundAmount > 0 && booking.payments.length > 0) {
          const primaryPayment = booking.payments[0];
          await tx.payment.update({
            where: { id: primaryPayment.id },
            data: {
              refundAmount: refund.refundAmount,
              refundedAt: now,
              status:
                refund.refundPercentage === 100
                  ? PaymentStatus.REFUNDED
                  : PaymentStatus.PARTIALLY_REFUNDED,
            },
          });
        }

        const updatedBooking = await tx.booking.update({
          where: { id: booking.id },
          data: {
            bookingStatus: BookingStatus.CANCELLED,
            cancellationReason: dto.reason?.trim() || 'Cancelled by user',
            isArchived: true,
            archivedAt: now,
          },
          include: {
            pitch: { select: { id: true, name: true } },
            bookingSlots: { include: { slot: true } },
            payments: true,
          },
        });

        return { booking: updatedBooking, refund };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  /**
   * TX-06 (FR-07 / UC-06): Gate QR Match Pass Verification & Check-In.
   */
  async checkInByQr(actor: JwtUser, dto: CheckInQrDto) {
    const verification = BookingDomainRules.verifyQrToken(dto.qrToken, this.qrSecret);
    if (!verification.valid) {
      throw new BadRequestException('Invalid or tampered QR Match Pass signature');
    }

    const now = new Date();
    return this.prisma.$transaction(async (tx) => {
      const pass = await tx.matchPass.findUnique({
        where: { qrTokenEncrypted: dto.qrToken.trim() },
        include: {
          booking: {
            include: {
              pitch: true,
              user: { select: { id: true, fullName: true, phone: true } },
              bookingSlots: { include: { slot: true } },
            },
          },
        },
      });

      if (!pass) {
        throw new NotFoundException('QR Match Pass not found in the system');
      }

      if (actor.role !== UserRole.ADMIN && pass.booking.pitch.ownerUserId !== actor.id) {
        throw new ForbiddenException('This QR ticket belongs to a different pitch owner');
      }

      if (pass.status !== TicketStatus.ACTIVE) {
        throw new ConflictException(`Ticket cannot be checked in (current status: ${pass.status})`);
      }

      const updatedPass = await tx.matchPass.update({
        where: { id: pass.id },
        data: {
          status: TicketStatus.USED,
          checkInStatus: CheckInStatus.ARRIVED,
          checkedInAt: now,
          scannedByUserId: actor.id,
        },
      });

      const updatedBooking = await tx.booking.update({
        where: { id: pass.bookingId },
        data: { bookingStatus: BookingStatus.IN_PLAY },
        include: {
          pitch: { select: { id: true, name: true } },
          user: { select: { id: true, fullName: true, phone: true } },
          bookingSlots: { include: { slot: true } },
        },
      });

      return {
        message: 'Check-in verified! Player is cleared to enter the pitch.',
        matchPass: updatedPass,
        booking: updatedBooking,
      };
    });
  }

  findPlayerBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        pitch: { select: { id: true, name: true, city: true, address: true, imageUrl: true } },
        bookingSlots: { include: { slot: true } },
        payments: true,
        matchPass: true,
        review: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOwnerBookings(ownerUserId: number, pitchId?: number) {
    return this.prisma.booking.findMany({
      where: {
        pitch: { ownerUserId },
        ...(pitchId ? { pitchId } : {}),
      },
      include: {
        pitch: { select: { id: true, name: true, city: true } },
        user: { select: { id: true, fullName: true, phone: true, email: true } },
        bookingSlots: { include: { slot: true } },
        payments: true,
        matchPass: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAllAdminBookings() {
    return this.prisma.booking.findMany({
      include: {
        pitch: { select: { id: true, name: true, city: true } },
        user: { select: { id: true, fullName: true, phone: true } },
        bookingSlots: { include: { slot: true } },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
