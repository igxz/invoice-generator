import { describe, it, expect } from 'vitest';
import { addDays, todayISO, getServicePeriod } from '../generator.js';

describe('Generator utilities', () => {
  describe('addDays', () => {
    it('should add days within the same month', () => {
      expect(addDays('2026-03-15', 1)).toBe('2026-03-16');
      expect(addDays('2026-03-15', 5)).toBe('2026-03-20');
    });

    it('should roll over to the next month', () => {
      expect(addDays('2026-03-30', 1)).toBe('2026-03-31');
      expect(addDays('2026-03-31', 1)).toBe('2026-04-01');
    });

    it('should roll over to the next year', () => {
      expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    });

    it('should handle February in non-leap year', () => {
      expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    });

    it('should handle February in leap year', () => {
      expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
      expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
    });

    it('should handle adding zero days', () => {
      expect(addDays('2026-03-15', 0)).toBe('2026-03-15');
    });
  });

  describe('todayISO', () => {
    it('should return date in YYYY-MM-DD format', () => {
      const today = todayISO();
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should return a valid date', () => {
      const today = todayISO();
      const date = new Date(today + 'T00:00:00');
      expect(date.toString()).not.toBe('Invalid Date');
    });
  });

  describe('getServicePeriod', () => {
    it('should return month and year for a given date', () => {
      const period = getServicePeriod('2026-03-15');
      expect(period).toContain('March');
      expect(period).toContain('2026');
    });

    it('should handle January', () => {
      const period = getServicePeriod('2026-01-01');
      expect(period).toContain('January');
    });

    it('should handle December', () => {
      const period = getServicePeriod('2026-12-31');
      expect(period).toContain('December');
    });
  });

  describe('Invoice date calculation (2nd last day of month)', () => {
    // This tests the logic the wizard uses to compute invoice dates
    function secondLastDay(year: number, month: number): string {
      const lastDay = new Date(year, month, 0).getDate();
      const day = lastDay - 1;
      const m = String(month).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      return `${year}-${m}-${d}`;
    }

    it('should be 30 for 31-day months', () => {
      expect(secondLastDay(2026, 1)).toBe('2026-01-30');  // January
      expect(secondLastDay(2026, 3)).toBe('2026-03-30');  // March
      expect(secondLastDay(2026, 5)).toBe('2026-05-30');  // May
      expect(secondLastDay(2026, 7)).toBe('2026-07-30');  // July
      expect(secondLastDay(2026, 8)).toBe('2026-08-30');  // August
      expect(secondLastDay(2026, 10)).toBe('2026-10-30'); // October
      expect(secondLastDay(2026, 12)).toBe('2026-12-30'); // December
    });

    it('should be 29 for 30-day months', () => {
      expect(secondLastDay(2026, 4)).toBe('2026-04-29');  // April
      expect(secondLastDay(2026, 6)).toBe('2026-06-29');  // June
      expect(secondLastDay(2026, 9)).toBe('2026-09-29');  // September
      expect(secondLastDay(2026, 11)).toBe('2026-11-29'); // November
    });

    it('should be 27 for February in non-leap year', () => {
      expect(secondLastDay(2026, 2)).toBe('2026-02-27');
      expect(secondLastDay(2025, 2)).toBe('2025-02-27');
    });

    it('should be 28 for February in leap year', () => {
      expect(secondLastDay(2028, 2)).toBe('2028-02-28');
      expect(secondLastDay(2024, 2)).toBe('2024-02-28');
    });

    it('should produce valid due date when combined with addDays', () => {
      // Invoice date March 30, due date = +1 day = March 31
      const invoiceDate = secondLastDay(2026, 3);
      expect(invoiceDate).toBe('2026-03-30');
      expect(addDays(invoiceDate, 1)).toBe('2026-03-31');

      // Invoice date Feb 27 (non-leap), due date = +1 day = Feb 28
      const febDate = secondLastDay(2026, 2);
      expect(febDate).toBe('2026-02-27');
      expect(addDays(febDate, 1)).toBe('2026-02-28');
    });
  });
});
