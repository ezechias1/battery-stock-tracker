import { describe, it, expect } from 'vitest';
import { formatRand, randToCents } from '../src/lib/money';

describe('formatRand', () => {
  it('formats whole rand', () => {
    expect(formatRand(95000)).toBe('R950.00');
  });
  it('formats fractional cents', () => {
    expect(formatRand(95050)).toBe('R950.50');
  });
  it('formats zero', () => {
    expect(formatRand(0)).toBe('R0.00');
  });
  it('formats large numbers with thousand separators', () => {
    expect(formatRand(1500000)).toBe('R15,000.00');
  });
});

describe('randToCents', () => {
  it('parses whole rand input', () => {
    expect(randToCents('950')).toBe(95000);
  });
  it('parses fractional rand input', () => {
    expect(randToCents('950.50')).toBe(95050);
  });
  it('parses with R prefix', () => {
    expect(randToCents('R950.50')).toBe(95050);
  });
  it('returns null for invalid input', () => {
    expect(randToCents('abc')).toBeNull();
  });
  it('returns null for negative input', () => {
    expect(randToCents('-10')).toBeNull();
  });
});
