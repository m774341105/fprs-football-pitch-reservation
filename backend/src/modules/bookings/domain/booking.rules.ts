import * as crypto from 'crypto';
import { BadRequestException } from '@nestjs/common';

export interface RefundCalculation {
  hoursUntilMatch: number;
  refundPercentage: 0 | 50 | 100;
  refundAmount: number;
}

export interface PriceSummary {
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  totalAmount: number;
  effectiveUnitPrice: number;
}

/**
 * Pure domain business rules for FPRS Bookings, Pricing, Refunds, and HMAC QR Tickets.
 * Strictly separated from NestJS Controllers and Prisma infrastructure (Section 6.1).
 */
export class BookingDomainRules {
  static generateBookingCode(): string {
    const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
    const year = new Date().getUTCFullYear();
    return `FPRS-${year}-${rand}`;
  }

  static generateTransactionReference(bookingCode: string): string {
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `TXN-${bookingCode}-${suffix}`;
  }

  /**
   * FR-04: Validate that all selected slots belong to the same pitch, same date,
   * and form a consecutive sequence of hours (e.g., 18:00-19:00, 19:00-20:00).
   */
  static validateConsecutiveSlots(
    slots: Array<{ id: number; pitchId: number; slotDate: Date; startTime: string; endTime: string }>,
  ): void {
    if (slots.length === 0) {
      throw new BadRequestException('At least one time slot must be selected');
    }
    if (slots.length > 4) {
      throw new BadRequestException('A single reservation cannot exceed 4 consecutive hours');
    }

    const sorted = [...slots].sort((a, b) => a.startTime.localeCompare(b.startTime));
    const firstPitchId = sorted[0].pitchId;
    const firstDateKey = sorted[0].slotDate.toISOString().slice(0, 10);

    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].pitchId !== firstPitchId) {
        throw new BadRequestException('All selected slots must belong to the same pitch');
      }
      if (sorted[i].slotDate.toISOString().slice(0, 10) !== firstDateKey) {
        throw new BadRequestException('All selected slots in a multi-slot booking must be on the same date');
      }
      if (i > 0 && sorted[i - 1].endTime !== sorted[i].startTime) {
        throw new BadRequestException('Selected multi-slot hours must be consecutive');
      }
    }
  }

  /**
   * FR-04: Apply multi-slot discount when booking 2 or more consecutive hours.
   */
  static calculateMultiSlotPrice(
    hourlyPrice: number,
    slotCount: number,
    multiSlotDiscountPct: number,
  ): PriceSummary {
    const subtotal = Number((hourlyPrice * slotCount).toFixed(2));
    const discountPercentage = slotCount >= 2 ? multiSlotDiscountPct : 0;
    const discountAmount = Number(((subtotal * discountPercentage) / 100).toFixed(2));
    const totalAmount = Number((subtotal - discountAmount).toFixed(2));
    const effectiveUnitPrice = Number((totalAmount / slotCount).toFixed(2));

    return {
      subtotal,
      discountPercentage,
      discountAmount,
      totalAmount,
      effectiveUnitPrice,
    };
  }

  /**
   * FR-05: Apply monthly recurring package discount across N weeks (default 4).
   */
  static calculateRecurringPrice(
    hourlyPrice: number,
    weeksCount: number,
    monthlyDiscountPct: number,
  ): PriceSummary {
    const subtotal = Number((hourlyPrice * weeksCount).toFixed(2));
    const discountPercentage = monthlyDiscountPct;
    const discountAmount = Number(((subtotal * discountPercentage) / 100).toFixed(2));
    const totalAmount = Number((subtotal - discountAmount).toFixed(2));
    const effectiveUnitPrice = Number((totalAmount / weeksCount).toFixed(2));

    return {
      subtotal,
      discountPercentage,
      discountAmount,
      totalAmount,
      effectiveUnitPrice,
    };
  }

  /**
   * FR-10 / TX-05 Cancellation & Refund Policy:
   * - > 12 hours before match: 100% refund
   * - > 4 hours and <= 12 hours before match: 50% refund
   * - <= 4 hours before match: 0% refund
   */
  static calculateRefund(
    paidAmount: number,
    matchStartUtc: Date,
    nowUtc: Date = new Date(),
  ): RefundCalculation {
    const diffMs = matchStartUtc.getTime() - nowUtc.getTime();
    const hoursUntilMatch = Number((diffMs / (1000 * 60 * 60)).toFixed(2));

    let refundPercentage: 0 | 50 | 100 = 0;
    if (hoursUntilMatch > 12) {
      refundPercentage = 100;
    } else if (hoursUntilMatch > 4) {
      refundPercentage = 50;
    }

    const refundAmount = Number(((paidAmount * refundPercentage) / 100).toFixed(2));
    return { hoursUntilMatch, refundPercentage, refundAmount };
  }

  /**
   * FR-06 / TX-02: Sign a tamper-proof HMAC-SHA256 QR Match Pass token.
   */
  static signQrToken(bookingCode: string, secret: string): string {
    const nonce = crypto.randomBytes(6).toString('hex');
    const payload = `${bookingCode}:${nonce}`;
    const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return `FPRS.${Buffer.from(payload, 'utf8').toString('base64url')}.${signature}`;
  }

  /**
   * FR-07 / TX-06: Verify cryptographic authenticity of a scanned QR Match Pass token.
   */
  static verifyQrToken(token: string, secret: string): { valid: boolean; bookingCode?: string } {
    const parts = token.trim().split('.');
    if (parts.length !== 3 || parts[0] !== 'FPRS') {
      return { valid: false };
    }
    try {
      const payload = Buffer.from(parts[1], 'base64url').toString('utf8');
      const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
      const providedBuf = Buffer.from(parts[2], 'hex');
      const expectedBuf = Buffer.from(expectedSig, 'hex');
      if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
        return { valid: false };
      }
      const [bookingCode] = payload.split(':');
      return { valid: true, bookingCode };
    } catch {
      return { valid: false };
    }
  }
}
