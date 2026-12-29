import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty({ example: 'فريق النجوم' })
  @IsString()
  @IsNotEmpty({ message: 'Team name is required' })
  @MaxLength(100)
  teamName!: string;
}
