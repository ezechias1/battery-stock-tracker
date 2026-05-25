import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '../src/lib/storage';
import type { Product } from '../src/types';

const sampleProduct: Product = {
  id: 'test-1',
  name: 'Test Battery',
  brand: 'Test',
  voltage: 12,
  ampHours: 60,
  intakeCost: 100000,
  suggestedSalePrice: 140000,
  stockOnHand: 10,
};

beforeEach(() => localStorage.clear());

describe('storage', () => {
  it('seeds products on first read when key is missing', () => {
    const products = storage.getProducts();
    expect(products).toHaveLength(100);
  });
  it('persists product updates', () => {
    storage.setProducts([sampleProduct]);
    expect(storage.getProducts()).toEqual([sampleProduct]);
  });
  it('returns empty arrays for sales and intakes when unset', () => {
    expect(storage.getSales()).toEqual([]);
    expect(storage.getIntakes()).toEqual([]);
  });
  it('reset wipes everything', () => {
    storage.setProducts([sampleProduct]);
    storage.reset();
    const products = storage.getProducts();
    expect(products).toHaveLength(100); // reseeded
  });
  it('subscribers fire on update', () => {
    let fired = 0;
    const unsub = storage.subscribe(() => fired++);
    storage.setProducts([sampleProduct]);
    expect(fired).toBe(1);
    unsub();
    storage.setProducts([sampleProduct]);
    expect(fired).toBe(1); // unsubscribed
  });
});
