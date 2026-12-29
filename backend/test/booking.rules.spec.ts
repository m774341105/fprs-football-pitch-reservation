import { BadRequestException } from '@nestjs/common';
import { BookingDomainRules } from '../src/modules/bookings/domain/booking.rules';

describe('BookingDomainRules (Unit Tests)', () => {
  describe('validateConsecutiveSlots (FR-04)', () => {
    const baseDate = new Date('2027-01-10T00:00:00.000Z');

    it('accepts consecutive slots on the same pitch and date', () => {
      expect(() =>
        BookingDomainRules.validateConsecutiveSlots([
          { id: 1, pitchId: 1, slotDate: baseDate, startTime: '18:00', endTime: '19:00' },
          { id: 2, pitchId: 1, slotDate: baseDate, startTime: '19:00', endTime: '20:00' },
        ]),
      ).not.toThrow();
    });

    it('rejects non-consecutive hours', () => {
      expect(() =>
        BookingDomainRules.validateConsecutiveSlots([
          { id: 1, pitchId: 1, slotDate: baseDate, startTime: '18:00', endTime: '19:00' },
          { id: 3, pitchId: 1, slotDate: baseDate, startTime: '20:00', endTime: '21:00' },
        ]),
      ).toThrow(BadRequestException);
    });

    it('rejects slots spanning different pitches', () => {
      expect(() =>
        BookingDomainRules.validateConsecutiveSlots([
          { id: 1, pitchId: 1, slotDate: baseDate, startTime: '18:00', endTime: '19:00' },
          { id: 2, pitchId: 2, slotDate: baseDate, startTime: '19:00', endTime: '20:00' },
        ]),
      ).toThrow(BadRequestException);
    });
  });

  describe('calculateMultiSlotPrice & calculateRecurringPrice', () => {
    it('does not apply multi-slot discount for a single hour', () => {
      const price = BookingDomainRules.calculateMultiSlotPrice(200, 1, 10);
      expect(price.totalAmount).toBe(200);
      expect(price.discountAmount).toBe(0);
    });

    it('applies 10% multi-slot discount for 2 consecutive hours', () => {
      const price = BookingDomainRules.calculateMultiSlotPrice(200, 2, 10);
      expect(price.subtotal).toBe(400);
      expect(price.discountAmount).toBe(40);
      expect(price.totalAmount).toBe(360);
    });

    it('applies 15% monthly discount for 4-week recurring subscription', () => {
      const price = BookingDomainRules.calculateRecurringPrice(200, 4, 15);
      expect(price.subtotal).toBe(800);
      expect(price.discountAmount).toBe(120);
      expect(price.totalAmount).toBe(680);
    });
  });

  describe('calculateRefund (FR-10 / TX-05)', () => {
    const now = new Date('2027-01-10T10:00:00.000Z');

    it('returns 100% refund when more than 12 hours remain before match', () => {
      const matchStart = new Date('2027-01-11T00:00:00.000Z'); // 14 hours later
      const refund = BookingDomainRules.calculateRefund(300, matchStart, now);
      expect(refund.refundPercentage).toBe(100);
      expect(refund.refundAmount).toBe(300);
    });

    it('returns 50% refund when between 4 and 12 hours remain before match', () => {
      const matchStart = new Date('2027-01-10T18:00:00.000Z'); // 8 hours later
      const refund = BookingDomainRules.calculateRefund(300, matchStart, now);
      expect(refund.refundPercentage).toBe(50);
      expect(refund.refundAmount).toBe(150);
    });

    it('returns 0% refund when 4 hours or less remain before match', () => {
      const matchStart = new Date('2027-01-10T12:00:00.000Z'); // 2 hours later
      const refund = BookingDomainRules.calculateRefund(300, matchStart, now);
      expect(refund.refundPercentage).toBe(0);
      expect(refund.refundAmount).toBe(0);
    });
  });

  describe('HMAC-SHA256 QR Match Pass Signing & Verification (FR-06 / FR-07)', () => {
    const secret = 'test-qr-secret-key';

    it('signs and verifies an authentic QR token', () => {
      const token = BookingDomainRules.signQrToken('FPRS-2027-ABC123', secret);
      const result = BookingDomainRules.verifyQrToken(token, secret);
      expect(result.valid).toBe(true);
      expect(result.bookingCode).toBe('FPRS-2027-ABC123');
    });

    it('rejects a tampered QR token', () => {
      const token = BookingDomainRules.signQrToken('FPRS-2027-ABC123', secret);
      const tampered = `${token.slice(0, -4)}ffff`;
      const result = BookingDomainRules.verifyQrToken(tampered, secret);
      expect(result.valid).toBe(false);
    });
  });
});
