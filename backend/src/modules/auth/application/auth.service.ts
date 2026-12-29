import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersRepository } from '../../users/infrastructure/users.repository';
import { SafeUser } from '../../users/domain/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from '../domain/jwt-payload.interface';

const BCRYPT_SALT_ROUNDS = 12; // NFR-S1

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ accessToken: string; user: SafeUser }> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existingByEmail = await this.usersRepository.findByEmail(normalizedEmail);
    if (existingByEmail) {
      throw new ConflictException('An account with this email already exists');
    }

    const existingByPhone = await this.usersRepository.findByPhone(dto.phone.trim());
    if (existingByPhone) {
      throw new ConflictException('An account with this phone number already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
    const createdUser = await this.usersRepository.create({
      fullName: dto.fullName.trim(),
      phone: dto.phone.trim(),
      email: normalizedEmail,
      passwordHash,
      role: dto.toUserRole(),
      isVerified: true,
      isActive: true,
    });

    const accessToken = this.signToken({
      sub: createdUser.id,
      email: createdUser.email,
      role: createdUser.role,
    });

    return { accessToken, user: createdUser };
  }

  async login(dto: LoginDto): Promise<{ accessToken: string; user: SafeUser }> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const userRecord = await this.usersRepository.findAuthRecordByEmail(normalizedEmail);

    if (!userRecord) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!userRecord.isActive) {
      throw new ForbiddenException('This account has been deactivated. Contact system administrator.');
    }

    const passwordMatches = await bcrypt.compare(dto.password, userRecord.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = this.signToken({
      sub: userRecord.id,
      email: userRecord.email,
      role: userRecord.role,
    });

    // Explicitly strip passwordHash before returning
    const safeUser: SafeUser = {
      id: userRecord.id,
      fullName: userRecord.fullName,
      phone: userRecord.phone,
      email: userRecord.email,
      role: userRecord.role,
      isVerified: userRecord.isVerified,
      isActive: userRecord.isActive,
      createdAt: userRecord.createdAt,
      updatedAt: userRecord.updatedAt,
    };

    return { accessToken, user: safeUser };
  }

  async getProfile(userId: number): Promise<SafeUser> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User account no longer exists');
    }
    return user;
  }

  private signToken(payload: JwtPayload): string {
    return this.jwtService.sign(payload);
  }
}
