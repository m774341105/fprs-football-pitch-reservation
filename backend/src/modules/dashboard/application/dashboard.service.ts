import { Injectable } from '@nestjs/common';
import { ApprovalStatus, BookingStatus, PaymentStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../../../common/infrastructure/prisma.service';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';

/**
 * Section 4.5: Real database-backed Dashboard & Reports (ZERO hardcoded values).
 */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(actor: JwtUser) {
    if (actor.role === UserRole.ADMIN) {
      return this.getAdminSummary();
    }
    if (actor.role === UserRole.OWNER) {
      return this.getOwnerSummary(actor.id);
    }
    return this.getPlayerSummary(actor.id);
  }

  private async getAdminSummary() {
    const [
      totalUsers,
      activeUsers,
      totalPitches,
      pendingPitches,
      totalBookings,
      confirmedBookings,
      revenueAgg,
      recentBookings,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.pitch.count(),
      this.prisma.pitch.count({ where: { approvalStatus: ApprovalStatus.PENDING } }),
      this.prisma.booking.count(),
      this.prisma.booking.count({
        where: { bookingStatus: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED, BookingStatus.IN_PLAY] } },
      }),
      this.prisma.payment.aggregate({
        where: { status: { in: [PaymentStatus.PAID, PaymentStatus.PARTIALLY_REFUNDED] } },
        _sum: { amount: true, refundAmount: true },
      }),
      this.prisma.booking.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          pitch: { select: { name: true, city: true } },
          user: { select: { fullName: true } },
        },
      }),
    ]);

    const grossRevenue = Number(revenueAgg._sum.amount ?? 0);
    const totalRefunds = Number(revenueAgg._sum.refundAmount ?? 0);

    return {
      role: UserRole.ADMIN,
      kpis: {
        totalUsers,
        activeUsers,
        totalPitches,
        pendingPitches,
        totalBookings,
        confirmedBookings,
        netRevenueSar: Number((grossRevenue - totalRefunds).toFixed(2)),
      },
      recentActivities: recentBookings.map((b) => ({
        id: b.id,
        bookingCode: b.bookingCode,
        pitchName: b.pitch.name,
        city: b.pitch.city,
        customerName: b.user?.fullName || b.offlineCustomerName || 'Offline Customer',
        bookingType: b.bookingType,
        bookingStatus: b.bookingStatus,
        totalAmount: Number(b.totalAmount),
        createdAt: b.createdAt,
      })),
    };
  }

  private async getOwnerSummary(ownerUserId: number) {
    const ownerPitches = await this.prisma.pitch.findMany({
      where: { ownerUserId },
      select: { id: true, name: true, approvalStatus: true },
    });
    const pitchIds = ownerPitches.map((p) => p.id);

    const [totalBookings, onlineCount, offlineCount, recurringCount, revenueAgg, recentBookings] =
      await Promise.all([
        this.prisma.booking.count({ where: { pitchId: { in: pitchIds } } }),
        this.prisma.booking.count({ where: { pitchId: { in: pitchIds }, bookingType: 'ONLINE' } }),
        this.prisma.booking.count({ where: { pitchId: { in: pitchIds }, bookingType: 'OFFLINE' } }),
        this.prisma.booking.count({ where: { pitchId: { in: pitchIds }, bookingType: 'RECURRING' } }),
        this.prisma.payment.aggregate({
          where: {
            booking: { pitchId: { in: pitchIds } },
            status: { in: [PaymentStatus.PAID, PaymentStatus.PARTIALLY_REFUNDED] },
          },
          _sum: { amount: true, refundAmount: true },
        }),
        this.prisma.booking.findMany({
          where: { pitchId: { in: pitchIds } },
          take: 8,
          orderBy: { createdAt: 'desc' },
          include: {
            pitch: { select: { name: true } },
            user: { select: { fullName: true, phone: true } },
            bookingSlots: { include: { slot: true } },
          },
        }),
      ]);

    const gross = Number(revenueAgg._sum.amount ?? 0);
    const refunds = Number(revenueAgg._sum.refundAmount ?? 0);

    return {
      role: UserRole.OWNER,
      kpis: {
        totalPitches: ownerPitches.length,
        approvedPitches: ownerPitches.filter((p) => p.approvalStatus === ApprovalStatus.APPROVED).length,
        totalBookings,
        onlineBookings: onlineCount,
        offlineBookings: offlineCount,
        recurringBookings: recurringCount,
        netRevenueSar: Number((gross - refunds).toFixed(2)),
      },
      recentActivities: recentBookings.map((b) => ({
        id: b.id,
        bookingCode: b.bookingCode,
        pitchName: b.pitch.name,
        customerName: b.user?.fullName || b.offlineCustomerName || 'Offline Customer',
        bookingType: b.bookingType,
        bookingStatus: b.bookingStatus,
        totalAmount: Number(b.totalAmount),
        createdAt: b.createdAt,
      })),
    };
  }

  private async getPlayerSummary(userId: number) {
    const [totalBookings, upcomingBookings, activeSubscriptions, totalTeams, recentBookings] =
      await Promise.all([
        this.prisma.booking.count({ where: { userId } }),
        this.prisma.booking.count({
          where: { userId, bookingStatus: { in: [BookingStatus.CONFIRMED, BookingStatus.IN_PLAY] } },
        }),
        this.prisma.recurringSub.count({ where: { userId, status: 'ACTIVE' } }),
        this.prisma.team.count({ where: { captainUserId: userId } }),
        this.prisma.booking.findMany({
          where: { userId },
          take: 6,
          orderBy: { createdAt: 'desc' },
          include: { pitch: { select: { name: true, city: true } } },
        }),
      ]);

    return {
      role: UserRole.PLAYER,
      kpis: {
        totalBookings,
        upcomingBookings,
        activeSubscriptions,
        totalTeams,
      },
      recentActivities: recentBookings.map((b) => ({
        id: b.id,
        bookingCode: b.bookingCode,
        pitchName: b.pitch.name,
        city: b.pitch.city,
        bookingType: b.bookingType,
        bookingStatus: b.bookingStatus,
        totalAmount: Number(b.totalAmount),
        createdAt: b.createdAt,
      })),
    };
  }
}
