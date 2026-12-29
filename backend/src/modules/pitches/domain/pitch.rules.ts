import { BadRequestException } from '@nestjs/common';

/**
 * Pure domain rules for Pitch operating hours and hourly slot generation.
 */
export class PitchDomainRules {
  static parseHour(hhmm: string): number {
    const match = /^([01]\d|2[0-3]):(00)$/.exec(hhmm);
    if (!match) {
      throw new BadRequestException(`Time "${hhmm}" must be on the hour in HH:00 format`);
    }
    return parseInt(match[1], 10);
  }

  static validateOperatingHours(openTime: string, closeTime: string): { openHour: number; closeHour: number } {
    const openHour = this.parseHour(openTime);
    const closeHour = this.parseHour(closeTime);
    if (closeHour <= openHour) {
      throw new BadRequestException('closeTime must be later than openTime');
    }
    return { openHour, closeHour };
  }

  static buildDailySlotDescriptors(
    pitchId: number,
    startDate: Date,
    days: number,
    openTime: string,
    closeTime: string,
  ): Array<{ pitchId: number; slotDate: Date; startTime: string; endTime: string }> {
    const { openHour, closeHour } = this.validateOperatingHours(openTime, closeTime);
    const descriptors: Array<{ pitchId: number; slotDate: Date; startTime: string; endTime: string }> = [];

    for (let offset = 0; offset < days; offset++) {
      const slotDate = new Date(Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth(),
        startDate.getUTCDate() + offset,
      ));
      for (let hour = openHour; hour < closeHour; hour++) {
        descriptors.push({
          pitchId,
          slotDate,
          startTime: `${String(hour).padStart(2, '0')}:00`,
          endTime: `${String(hour + 1).padStart(2, '0')}:00`,
        });
      }
    }
    return descriptors;
  }
}
