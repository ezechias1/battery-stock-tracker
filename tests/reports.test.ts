import { describe, it, expect } from 'vitest';
import { dailyReport } from '../src/lib/reports';
import type { Product, SaleRecord } from '../src/types';

const product: Product = {
  id: 'p1', name: 'Test', brand: 'T', voltage: 12, ampHours: 60,
  intakeCost: 100000, suggestedSalePrice: 140000, stockOnHand: 10,
};

const today = new Date('2026-05-25T12:00:00').getTime();
const yesterday = new Date('2026-05-24T12:00:00').getTime();

const sales: SaleRecord[] = [
  { id: 's1', productId: 'p1', quantity: 2, unitSalePrice: 150000, timestamp: today },
  { id: 's2', productId: 'p1', quantity: 1, unitSalePrice: 140000, timestamp: yesterday },
];

describe('dailyReport', () => {
  it('filters sales to the given date only', () => {
    const r = dailyReport(new Date(today), sales, [product]);
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0].units).toBe(2);
  });
  it('sums revenue across same-day sales', () => {
    const r = dailyReport(new Date(today), sales, [product]);
    expect(r.totalRevenue).toBe(300000);
  });
  it('computes profit using product intake cost', () => {
    const r = dailyReport(new Date(today), sales, [product]);
    // 2 units * (150000 - 100000) = 100000
    expect(r.totalProfit).toBe(100000);
  });
  it('returns empty report when no sales match', () => {
    const r = dailyReport(new Date('2026-01-01'), sales, [product]);
    expect(r.lines).toEqual([]);
    expect(r.totalRevenue).toBe(0);
  });
});
