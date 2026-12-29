import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMethod } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class LockSlotsDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  pitchId!: number;

  @ApiProperty({ type: [Number], example: [101, 102] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  @Type(() => Number)
  @IsInt({ each: true })
  slotIds!: number[];
}

export class ConfirmPaymentDto {
  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.MADA })
  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @ApiPropertyOptional({ example: 'حسين حبيب' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  cardHolderName?: string;

  @ApiPropertyOptional({ example: 'MADA-98472910' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  providerReference?: string;
}

export class CreateRecurringBookingDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  pitchId!: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  teamId?: number;

  @ApiProperty({ example: '2027-01-02' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'startDate must be YYYY-MM-DD' })
  startDate!: string;

  @ApiProperty({ example: '20:00' })
  @Matches(/^([01]\d|2[0-3]):00$/, { message: 'startTime must be HH:00' })
  startTime!: string;

  @ApiPropertyOptional({ example: 4, default: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(8)
  weeksCount?: number;

  @ApiProperty({ enum: PaymentMethod, default: PaymentMethod.MADA })
  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;
}

export class CreateOfflineBookingDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  pitchId!: number;

  @ApiProperty({ type: [Number], example: [205] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  @Type(() => Number)
  @IsInt({ each: true })
  slotIds!: number[];

  @ApiProperty({ example: 'أحمد سعيد' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  customerName!: string;

  @ApiProperty({ example: '0501234567' })
  @IsString()
  @Matches(/^[0-9+]{9,15}$/)
  customerPhone!: string;

  @ApiProperty({ example: 100 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  depositAmount!: number;
}

export class CancelBookingDto {
  @ApiPropertyOptional({ example: 'تغيير موعد الفريق' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class CheckInQrDto {
  @ApiProperty({ example: 'FPRS.base64payload.hmacsignature' })
  @IsString()
  @IsNotEmpty()
  qrToken!: string;
}
