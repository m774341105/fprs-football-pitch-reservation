import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { UsersRepository } from '../infrastructure/users.repository';
import { SafeUser } from '../domain/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  findAll(filters?: { role?: UserRole; search?: string; isActive?: boolean }): Promise<SafeUser[]> {
    return this.usersRepository.findAll(filters);
  }

  async findOne(id: number): Promise<SafeUser> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async create(dto: CreateUserDto): Promise<SafeUser> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existingEmail = await this.usersRepository.findByEmail(normalizedEmail);
    if (existingEmail) {
      throw new ConflictException('Email is already registered');
    }
    const existingPhone = await this.usersRepository.findByPhone(dto.phone.trim());
    if (existingPhone) {
      throw new ConflictException('Phone number is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    return this.usersRepository.create({
      fullName: dto.fullName.trim(),
      phone: dto.phone.trim(),
      email: normalizedEmail,
      passwordHash,
      role: dto.role,
      isActive: dto.isActive ?? true,
      isVerified: true,
    });
  }

  async update(id: number, dto: UpdateUserDto): Promise<SafeUser> {
    await this.findOne(id);
    return this.usersRepository.update(id, {
      ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
      ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
      ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() } : {}),
      ...(dto.role !== undefined ? { role: dto.role } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    });
  }

  async updateStatus(id: number, isActive: boolean, actorUserId: number): Promise<SafeUser> {
    if (id === actorUserId && !isActive) {
      throw new BadRequestException('Administrators cannot deactivate their own account');
    }
    await this.findOne(id);
    return this.usersRepository.update(id, { isActive });
  }

  async remove(id: number, actorUserId: number): Promise<{ message: string; user: SafeUser }> {
    if (id === actorUserId) {
      throw new BadRequestException('Administrators cannot delete their own account');
    }
    await this.findOne(id);
    const deleted = await this.usersRepository.delete(id);
    return { message: 'User deleted successfully', user: deleted };
  }
}
