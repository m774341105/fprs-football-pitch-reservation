export type UserRole = 'PLAYER' | 'OWNER' | 'ADMIN';
export type SurfaceType = 'NATURAL' | 'ARTIFICIAL';
export type PitchSize = 'FIVE_V_FIVE' | 'SEVEN_V_SEVEN' | 'ELEVEN_V_ELEVEN';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type SlotStatus = 'AVAILABLE' | 'LOCKED' | 'BOOKED' | 'SUBSCRIPTION' | 'OFFLINE_BOOKED' | 'MAINTENANCE';
export type BookingType = 'ONLINE' | 'OFFLINE' | 'RECURRING';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'IN_PLAY' | 'COMPLETED' | 'CANCELLED';
export type PaymentMethod = 'MADA' | 'CARD' | 'QR_PAY' | 'CASH';

export interface User {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Pitch {
  id: number;
  ownerUserId: number;
  name: string;
  city: string;
  address: string;
  description?: string | null;
  imageUrl?: string | null;
  amenities: string[];
  surfaceType: SurfaceType;
  pitchSize: PitchSize;
  hourlyPrice: string | number;
  multiSlotDisc: string | number;
  monthlyDisc: string | number;
  openTime: string;
  closeTime: string;
  licenseNumber?: string | null;
  approvalStatus: ApprovalStatus;
  isActive: boolean;
  averageRating?: number;
  owner?: { id: number; fullName: string; phone: string };
  reviews?: Review[];
  _count?: { bookings: number; reviews: number };
}

export interface TimeSlot {
  id: number;
  pitchId: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
  lockExpiresAt?: string | null;
  lockedByUserId?: number | null;
}

export interface MatchPass {
  id: number;
  bookingId: number;
  qrTokenEncrypted: string;
  status: 'ACTIVE' | 'USED' | 'CANCELLED';
  checkInStatus: 'PENDING' | 'ARRIVED' | 'NO_SHOW';
  checkedInAt?: string | null;
}

export interface Booking {
  id: number;
  bookingCode: string;
  userId?: number | null;
  pitchId: number;
  bookingType: BookingType;
  totalAmount: string | number;
  paidAmount: string | number;
  remainingAmount: string | number;
  bookingStatus: BookingStatus;
  cancellationReason?: string | null;
  isArchived: boolean;
  offlineCustomerName?: string | null;
  offlineCustomerPhone?: string | null;
  createdAt: string;
  pitch?: { id: number; name: string; city: string; address?: string; imageUrl?: string | null };
  user?: { id: number; fullName: string; phone: string; email?: string } | null;
  bookingSlots?: Array<{ id: number; slotPriceApplied: string | number; slot: TimeSlot }>;
  payments?: Array<{
    id: number;
    amount: string | number;
    paymentMethod: PaymentMethod;
    status: string;
    refundAmount: string | number;
    transactionReference: string;
  }>;
  matchPass?: MatchPass | null;
  review?: Review | null;
}

export interface Review {
  id: number;
  bookingId: number;
  rating: number;
  comment?: string | null;
  createdAt: string;
  player?: { id: number; fullName: string };
}

export interface DashboardSummary {
  role: UserRole;
  kpis: Record<string, number>;
  recentActivities: Array<{
    id: number;
    bookingCode: string;
    pitchName: string;
    city?: string;
    customerName?: string;
    bookingType: BookingType;
    bookingStatus: BookingStatus;
    totalAmount: number;
    createdAt: string;
  }>;
}

export interface MaintenanceRecord {
  id: number;
  pitchId: number;
  startDatetime: string;
  endDatetime: string;
  maintenanceReason: string;
  status: string;
}
