import { describe, it, expect } from 'vitest';
import { isSameDay, dayStart, dayEnd, formatDateISO } from '../src/lib/date';

describe('isSameDay', () => {
  it('returns true for same calendar day', () => {
    const a = new Date('2026-05-25T09:00:00');
    const b = new Date('2026-05-25T23:30:00');
    expect(isSameDay(a.getTime(), b.getTime())).toBe(true);
  });
  it('returns false for different days', () => {
    const a = new Date('2026-05-25T23:59:00');
    const b = new Date('2026-05-26T00:01:00');
    expect(isSameDay(a.getTime(), b.getTime())).toBe(false);
  });
});

describe('dayStart / dayEnd', () => {
  it('dayStart is midnight', () => {
    const d = new Date('2026-05-25T15:30:00');
    expect(new Date(dayStart(d)).getHours()).toBe(0);
    expect(new Date(dayStart(d)).getMinutes()).toBe(0);
  });
  it('dayEnd is 23:59:59.999', () => {
    const d = new Date('2026-05-25T15:30:00');
    const end = new Date(dayEnd(d));
    expect(end.getHours()).toBe(23);
    expect(end.getMinutes()).toBe(59);
  });
});

describe('formatDateISO', () => {
  it('formats date as YYYY-MM-DD', () => {
    expect(formatDateISO(new Date('2026-05-25T15:30:00'))).toBe('2026-05-25');
  });
});
