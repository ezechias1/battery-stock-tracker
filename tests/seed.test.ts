import { describe, it, expect } from 'vitest';
import { seedProducts } from '../src/lib/seed';

describe('seedProducts', () => {
  const products = seedProducts();

  it('generates exactly 100 products', () => {
    expect(products).toHaveLength(100);
  });
  it('every product has a unique id', () => {
    const ids = new Set(products.map(p => p.id));
    expect(ids.size).toBe(100);
  });
  it('every product has positive intake cost and suggested price', () => {
    for (const p of products) {
      expect(p.intakeCost).toBeGreaterThan(0);
      expect(p.suggestedSalePrice).toBeGreaterThan(p.intakeCost);
    }
  });
  it('suggested price equals intake cost * 1.4', () => {
    for (const p of products) {
      expect(p.suggestedSalePrice).toBe(Math.round(p.intakeCost * 1.4));
    }
  });
  it('voltages are limited to 6, 12, or 24', () => {
    for (const p of products) {
      expect([6, 12, 24]).toContain(p.voltage);
    }
  });
  it('at least 5 products have low stock (< 5)', () => {
    const low = products.filter(p => p.stockOnHand < 5);
    expect(low.length).toBeGreaterThanOrEqual(5);
  });
});
