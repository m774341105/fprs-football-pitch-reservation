import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../src/modules/users/application/users.service';

describe('UsersService (Team Leader Unit Tests — User Management & RBAC Safety)', () => {
  const mockUsersRepo = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findByPhone: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let usersService: UsersService;

  beforeEach(() => {
    jest.clearAllMocks();
    usersService = new UsersService(mockUsersRepo as any);
  });

  it('creates a new user with bcrypt-hashed password and normalized email', async () => {
    mockUsersRepo.findByEmail.mockResolvedValue(null);
    mockUsersRepo.findByPhone.mockResolvedValue(null);
    mockUsersRepo.create.mockImplementation(async (data) => ({
      id: 10,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      role: data.role,
      isActive: data.isActive,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const created = await usersService.create({
      fullName: 'فهد الشمري',
      phone: '0551122334',
      email: 'FAHAD@FPRS.SA',
      password: 'Password@123',
      role: UserRole.OWNER,
    });

    expect(created.email).toBe('fahad@fprs.sa');
    expect(created.role).toBe(UserRole.OWNER);
    const savedArg = mockUsersRepo.create.mock.calls[0][0];
    expect(await bcrypt.compare('Password@123', savedArg.passwordHash)).toBe(true);
  });

  it('rejects duplicate phone number with 409 Conflict', async () => {
    mockUsersRepo.findByEmail.mockResolvedValue(null);
    mockUsersRepo.findByPhone.mockResolvedValue({ id: 3, phone: '0551122334' });

    await expect(
      usersService.create({
        fullName: 'Duplicate Phone',
        phone: '0551122334',
        email: 'unique@fprs.sa',
        password: 'Password@123',
        role: UserRole.PLAYER,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('prevents an admin from deactivating their own account', async () => {
    await expect(usersService.updateStatus(1, false, 1)).rejects.toThrow(BadRequestException);
    expect(mockUsersRepo.update).not.toHaveBeenCalled();
  });

  it('deactivates another user account cleanly', async () => {
    mockUsersRepo.findById.mockResolvedValue({ id: 5, isActive: true });
    mockUsersRepo.update.mockResolvedValue({ id: 5, isActive: false });

    const res = await usersService.updateStatus(5, false, 1);
    expect(res.isActive).toBe(false);
    expect(mockUsersRepo.update).toHaveBeenCalledWith(5, { isActive: false });
  });

  it('prevents an admin from deleting their own account', async () => {
    await expect(usersService.remove(1, 1)).rejects.toThrow(BadRequestException);
  });

  it('throws 404 NotFoundException when looking up a non-existent user', async () => {
    mockUsersRepo.findById.mockResolvedValue(null);
    await expect(usersService.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
