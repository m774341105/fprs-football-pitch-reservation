import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApprovalStatus, PitchSize, SurfaceType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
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

export class CreatePitchDto {
  @ApiProperty({ example: 'ملعب الأبطال الرياضي' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'الرياض' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  city!: string;

  @ApiProperty({ example: 'حي النرجس، طريق الملك سلمان' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  address!: string;

  @ApiPropertyOptional({ example: 'ملعب حديث بإضاءة ليلية ومرافق متكاملة' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @ApiPropertyOptional({ type: [String], example: ['إضاءة LED', 'غرف تبديل', 'مواقف'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiProperty({ enum: SurfaceType })
  @IsEnum(SurfaceType)
  surfaceType!: SurfaceType;

  @ApiProperty({ enum: PitchSize })
  @IsEnum(PitchSize)
  pitchSize!: PitchSize;

  @ApiProperty({ example: 200 })
  @Type(() => Number)
  @IsNumber()
  @Min(10)
  @Max(10000)
  hourlyPrice!: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(50)
  multiSlotDisc?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(50)
  monthlyDisc?: number;

  @ApiProperty({ example: '16:00' })
  @Matches(/^([01]\d|2[0-3]):00$/, { message: 'openTime must use HH:00 format' })
  openTime!: string;

  @ApiProperty({ example: '23:00' })
  @Matches(/^([01]\d|2[0-3]):00$/, { message: 'closeTime must use HH:00 format' })
  closeTime!: string;

  @ApiPropertyOptional({ example: 'CR-RYD-2026-999' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  licenseNumber?: string;
}

export class UpdatePitchDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @IsOptional()
  @IsEnum(SurfaceType)
  surfaceType?: SurfaceType;

  @IsOptional()
  @IsEnum(PitchSize)
  pitchSize?: PitchSize;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(10)
  @Max(10000)
  hourlyPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(50)
  multiSlotDisc?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(50)
  monthlyDisc?: number;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):00$/)
  openTime?: string;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):00$/)
  closeTime?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class QueryPitchesDto {
  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsEnum(SurfaceType)
  surfaceType?: SurfaceType;

  @IsOptional()
  @IsEnum(PitchSize)
  pitchSize?: PitchSize;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(ApprovalStatus)
  approvalStatus?: ApprovalStatus;
}

export class GenerateSlotsDto {
  @ApiProperty({ example: '2026-12-30' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'startDate must be YYYY-MM-DD' })
  startDate!: string;

  @ApiProperty({ example: 14, minimum: 1, maximum: 60 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  days!: number;
}

export class ApprovePitchDto {
  @ApiProperty({ enum: [ApprovalStatus.APPROVED, ApprovalStatus.REJECTED] })
  @IsEnum(ApprovalStatus)
  approvalStatus!: ApprovalStatus;
}
