import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsString, Matches, MinLength, MaxLength } from 'class-validator';
import { UserRole } from '@prisma/client';

export enum PublicRegisterRole {
  PLAYER = 'PLAYER',
  OWNER = 'OWNER',
}

export class RegisterDto {
  @ApiProperty({ example: 'سالم الدوسري' })
  @IsString()
  @IsNotEmpty({ message: 'Full name is required' })
  @MaxLength(100)
  fullName!: string;

  @ApiProperty({ example: '0551234567' })
  @IsString()
  @IsNotEmpty({ message: 'Phone number is required' })
  @Matches(/^[0-9+]{9,15}$/, { message: 'Phone number must be 9 to 15 digits' })
  phone!: string;

  @ApiProperty({ example: 'salem@example.com' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @MaxLength(120)
  email!: string;

  @ApiProperty({ example: 'StrongPass@123', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(64)
  password!: string;

  @ApiProperty({ enum: PublicRegisterRole, default: PublicRegisterRole.PLAYER })
  @IsEnum(PublicRegisterRole, { message: 'Role must be either PLAYER or OWNER' })
  role: PublicRegisterRole = PublicRegisterRole.PLAYER;

  toUserRole(): UserRole {
    return this.role === PublicRegisterRole.OWNER ? UserRole.OWNER : UserRole.PLAYER;
  }
}
