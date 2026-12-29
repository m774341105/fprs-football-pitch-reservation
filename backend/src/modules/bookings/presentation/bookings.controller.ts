import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';
import { BookingsService } from '../application/bookings.service';
import {
  CancelBookingDto,
  CheckInQrDto,
  ConfirmPaymentDto,
  CreateOfflineBookingDto,
  CreateRecurringBookingDto,
  LockSlotsDto,
} from '../application/dto/booking.dto';

@ApiTags('Bookings, Transactions & QR Check-In')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('my')
  @Roles(UserRole.PLAYER, UserRole.ADMIN)
  @ApiOperation({ summary: 'List bookings and QR Match Passes for authenticated Player' })
  findMyBookings(@CurrentUser() user: JwtUser) {
    return this.bookingsService.findPlayerBookings(user.id);
  }

  @Get('owner')
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiQuery({ name: 'pitchId', required: false })
  @ApiOperation({ summary: 'List bookings for pitches owned by authenticated Pitch Owner (RBAC isolated)' })
  findOwnerBookings(@CurrentUser() user: JwtUser, @Query('pitchId') pitchId?: string) {
    return this.bookingsService.findOwnerBookings(
      user.id,
      pitchId ? parseInt(pitchId, 10) : undefined,
    );
  }

  @Get('admin/all')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List recent platform-wide bookings (Admin only)' })
  findAllAdmin() {
    return this.bookingsService.findAllAdminBookings();
  }

  @Post('lock')
  @Roles(UserRole.PLAYER)
  @ApiOperation({ summary: 'TX-01 / FR-04: Atomically lock 1-4 consecutive slots for 5 minutes' })
  lockSlots(@CurrentUser() user: JwtUser, @Body() dto: LockSlotsDto) {
    return this.bookingsService.lockMultiSlots(user.id, dto);
  }

  @Post(':id/release')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PLAYER)
  @ApiOperation({ summary: 'Release a pending 5-minute temporary slot lock immediately' })
  releaseLock(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtUser) {
    return this.bookingsService.releaseLock(id, user.id);
  }

  @Post(':id/pay')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PLAYER)
  @ApiOperation({ summary: 'TX-02 / FR-06: Confirm payment and issue HMAC-SHA256 QR Match Pass' })
  confirmPayment(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUser,
    @Body() dto: ConfirmPaymentDto,
  ) {
    return this.bookingsService.confirmPayment(id, user.id, dto);
  }

  @Post('recurring')
  @Roles(UserRole.PLAYER)
  @ApiOperation({ summary: 'TX-03 / FR-05: Lock and confirm a 4-week recurring weekly subscription' })
  createRecurring(@CurrentUser() user: JwtUser, @Body() dto: CreateRecurringBookingDto) {
    return this.bookingsService.createRecurringSubscription(user.id, dto);
  }

  @Post('offline')
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'TX-04 / FR-08: Record direct offline/phone booking for Pitch Owner' })
  createOffline(@CurrentUser() user: JwtUser, @Body() dto: CreateOfflineBookingDto) {
    return this.bookingsService.createOfflineBooking(user, dto);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PLAYER, UserRole.OWNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'TX-05 / FR-10: Cancel booking, apply auto-refund policy, and soft-archive' })
  cancelBooking(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUser,
    @Body() dto: CancelBookingDto,
  ) {
    return this.bookingsService.cancelBooking(id, user, dto);
  }

  @Post('check-in')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'TX-06 / FR-07: Scan and verify QR Match Pass at pitch gate' })
  checkIn(@CurrentUser() user: JwtUser, @Body() dto: CheckInQrDto) {
    return this.bookingsService.checkInByQr(user, dto);
  }
}
