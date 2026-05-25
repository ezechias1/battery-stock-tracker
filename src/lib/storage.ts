import type { Product, IntakeRecord, SaleRecord } from '../types';
import { seedProducts } from './seed';

const KEY_PRODUCTS = 'stock.products';
const KEY_INTAKES = 'stock.intakes';
const KEY_SALES = 'stock.sales';

type Listener = () => void;
const listeners = new Set<Listener>();
function notify() { listeners.forEach(l => l()); }

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  notify();
}

export const storage = {
  getProducts(): Product[] {
    const existing = readJSON<Product[] | null>(KEY_PRODUCTS, null);
    if (existing && existing.length > 0) return existing;
    const seeded = seedProducts();
    writeJSON(KEY_PRODUCTS, seeded);
    return seeded;
  },
  setProducts(products: Product[]) {
    writeJSON(KEY_PRODUCTS, products);
  },
  getIntakes(): IntakeRecord[] {
    return readJSON<IntakeRecord[]>(KEY_INTAKES, []);
  },
  setIntakes(intakes: IntakeRecord[]) {
    writeJSON(KEY_INTAKES, intakes);
  },
  getSales(): SaleRecord[] {
    return readJSON<SaleRecord[]>(KEY_SALES, []);
  },
  setSales(sales: SaleRecord[]) {
    writeJSON(KEY_SALES, sales);
  },
  reset() {
    localStorage.removeItem(KEY_PRODUCTS);
    localStorage.removeItem(KEY_INTAKES);
    localStorage.removeItem(KEY_SALES);
    notify();
  },
  subscribe(fn: Listener): () => void {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  },
};
