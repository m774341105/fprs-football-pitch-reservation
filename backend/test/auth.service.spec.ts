import { ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthService } from '../src/modules/auth/application/auth.service';
import { PublicRegisterRole, RegisterDto } from '../src/modules/auth/application/dto/register.dto';

describe('AuthService (Security & Authentication Unit Tests)', () => {
  const mockUsersRepo = {
    findByEmail: jest.fn(),
    findByPhone: jest.fn(),
    findAuthRecordByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock.jwt.token'),
  } as unknown as JwtService;

  let authService: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    authService = new AuthService(mockUsersRepo as any, mockJwtService);
  });

  it('hashes password with bcrypt and never exposes passwordHash on register', async () => {
    mockUsersRepo.findByEmail.mockResolvedValue(null);
    mockUsersRepo.findByPhone.mockResolvedValue(null);
    mockUsersRepo.create.mockImplementation(async (data) => ({
      id: 1,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      role: data.role,
      isVerified: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const dto = new RegisterDto();
    dto.fullName = 'سالم الدوسري';
    dto.phone = '0551234567';
    dto.email = 'salem@fprs.sa';
    dto.password = 'StrongPass@123';
    dto.role = PublicRegisterRole.PLAYER;

    const result = await authService.register(dto);
    expect(result.accessToken).toBe('mock.jwt.token');
    expect((result.user as any).passwordHash).toBeUndefined();

    const storedArg = mockUsersRepo.create.mock.calls[0][0];
    expect(storedArg.passwordHash).not.toBe('StrongPass@123');
    expect(await bcrypt.compare('StrongPass@123', storedArg.passwordHash)).toBe(true);
  });

  it('rejects duplicate email registration with 409 Conflict', async () => {
    mockUsersRepo.findByEmail.mockResolvedValue({ id: 1, email: 'dup@fprs.sa' });
    const dto = new RegisterDto();
    dto.fullName = 'Test';
    dto.phone = '0550000000';
    dto.email = 'dup@fprs.sa';
    dto.password = 'StrongPass@123';
    dto.role = PublicRegisterRole.PLAYER;

    await expect(authService.register(dto)).rejects.toThrow(ConflictException);
  });

  it('rejects invalid password with 401 Unauthorized', async () => {
    const hash = await bcrypt.hash('Correct@123', 4);
    mockUsersRepo.findAuthRecordByEmail.mockResolvedValue({
      id: 1,
      email: 'player@fprs.sa',
      passwordHash: hash,
      role: UserRole.PLAYER,
      isActive: true,
    });

    await expect(
      authService.login({ email: 'player@fprs.sa', password: 'WrongPassword' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('blocks deactivated accounts from logging in (403 Forbidden)', async () => {
    const hash = await bcrypt.hash('Correct@123', 4);
    mockUsersRepo.findAuthRecordByEmail.mockResolvedValue({
      id: 2,
      email: 'disabled@fprs.sa',
      passwordHash: hash,
      role: UserRole.PLAYER,
      isActive: false,
    });

    await expect(
      authService.login({ email: 'disabled@fprs.sa', password: 'Correct@123' }),
    ).rejects.toThrow(ForbiddenException);
  });
});
