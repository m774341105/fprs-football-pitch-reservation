import { UserRole } from '@prisma/client';

/**
 * Domain representation of a User safe for API responses.
 * passwordHash is intentionally excluded to satisfy Security Requirement Section 10.
 */
export interface SafeUser {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserAuthRecord extends SafeUser {
  passwordHash: string;
}

export const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  phone: true,
  email: true,
  role: true,
  isVerified: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;
