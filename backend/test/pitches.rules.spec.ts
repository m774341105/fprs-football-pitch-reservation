import { BadRequestException } from '@nestjs/common';
import { PitchDomainRules } from '../src/modules/pitches/domain/pitch.rules';

describe('PitchDomainRules (Unit Tests — FR-02 / FR-03 Slot Generation)', () => {
  describe('parseHour & validateOperatingHours', () => {
    it('parses valid hourly strings in HH:00 format', () => {
      expect(PitchDomainRules.parseHour('08:00')).toBe(8);
      expect(PitchDomainRules.parseHour('23:00')).toBe(23);
    });

    it('rejects non-hourly or malformed time strings', () => {
      expect(() => PitchDomainRules.parseHour('16:30')).toThrow(BadRequestException);
      expect(() => PitchDomainRules.parseHour('25:00')).toThrow(BadRequestException);
      expect(() => PitchDomainRules.parseHour('invalid')).toThrow(BadRequestException);
    });

    it('rejects operating hours where closeTime is equal to or earlier than openTime', () => {
      expect(() => PitchDomainRules.validateOperatingHours('20:00', '20:00')).toThrow(
        BadRequestException,
      );
      expect(() => PitchDomainRules.validateOperatingHours('22:00', '18:00')).toThrow(
        BadRequestException,
      );
    });
  });

  describe('buildDailySlotDescriptors', () => {
    it('generates exact consecutive hourly slots across multiple days', () => {
      const start = new Date('2027-02-01T00:00:00.000Z');
      const slots = PitchDomainRules.buildDailySlotDescriptors(7, start, 2, '18:00', '21:00');

      // 2 days * 3 hours/day (18-19, 19-20, 20-21) = 6 slots
      expect(slots).toHaveLength(6);
      expect(slots[0]).toEqual({
        pitchId: 7,
        slotDate: new Date('2027-02-01T00:00:00.000Z'),
        startTime: '18:00',
        endTime: '19:00',
      });
      expect(slots[5]).toEqual({
        pitchId: 7,
        slotDate: new Date('2027-02-02T00:00:00.000Z'),
        startTime: '20:00',
        endTime: '21:00',
      });
    });
  });
});
