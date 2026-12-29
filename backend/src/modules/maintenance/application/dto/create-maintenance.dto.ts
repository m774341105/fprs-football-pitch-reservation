import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateMaintenanceDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  pitchId!: number;

  @ApiProperty({ example: '2027-01-05T16:00:00.000Z' })
  @IsDateString()
  startDatetime!: string;

  @ApiProperty({ example: '2027-01-05T20:00:00.000Z' })
  @IsDateString()
  endDatetime!: string;

  @ApiProperty({ example: 'صيانة العشب الصناعي وإصلاح كشافات الإضاءة' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  maintenanceReason!: string;
}
