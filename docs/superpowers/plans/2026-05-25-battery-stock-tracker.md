# Battery Stock Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React + TypeScript stock intake / sales tracker for a car-battery shop, persisted in localStorage, with 100 seeded products and a daily report.

**Architecture:** Single-page React app. All state lives in `localStorage`; the `storage.ts` module is the only boundary touching it. Hooks subscribe to a tiny pub-sub layer so components re-render when data changes. Pure utility functions (`money`, `date`, `seed`, `reports`) are unit-tested; React pages are tested manually with Playwright on mobile + desktop viewports.

**Tech Stack:** React 18, Vite, TypeScript, React Router 6, Vitest (unit), Playwright (manual verification), plain CSS, deployed on Vercel.

---

## File Map

```
src/
  main.tsx                 # Vite entry
  App.tsx                  # Router + layout shell + ErrorBoundary
  types.ts                 # Product, IntakeRecord, SaleRecord
  styles.css               # Globals, tokens, dark theme
  lib/
    money.ts               # cents <-> "R0.00" formatting
    date.ts                # day-bucket helpers (isSameDay, dayStart, dayEnd)
    seed.ts                # 100-battery generator
    storage.ts             # Typed wrapper around localStorage + pub-sub
    reports.ts             # dailyReport(date, sales, products)
  hooks/
    useProducts.ts
    useSales.ts
    useIntakes.ts
  components/
    Layout.tsx             # Sidebar + mobile header + nav
    Toast.tsx              # Toast provider + hook
    StatCard.tsx
    ProductPicker.tsx
    StockTable.tsx
    ErrorBoundary.tsx
  pages/
    DashboardPage.tsx
    StockPage.tsx
    IntakePage.tsx
    SalePage.tsx
    ReportPage.tsx
    SettingsPage.tsx
tests/
  money.test.ts
  date.test.ts
  seed.test.ts
  storage.test.ts
  reports.test.ts
```

Tests live next to the file they cover via `<name>.test.ts` co-location convention. Vitest finds them by glob.

---

## Task 1: Scaffold Vite + React + TypeScript + Vitest + Router

**Files:**
- Create: project root (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`)
- Create: `.gitignore`

- [ ] **Step 1: Scaffold Vite**

Run from `/Users/kevinsmac/Desktop/battery-stock-tracker/`:
```bash
npm create vite@latest . -- --template react-ts
```
Press `y` to "remove existing files" if prompted (the docs/ folder will be preserved by git history but Vite may overwrite-and-restore — verify after).

- [ ] **Step 2: Install runtime + test deps**

```bash
npm install react-router-dom
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @types/node
```

- [ ] **Step 3: Add Vitest config**

Replace `vite.config.ts` with:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});
```

Create `tests/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest';
```

Add to `package.json` scripts:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 4: Verify scaffold runs**

```bash
npm run dev
```
Expected: Vite reports `http://localhost:5173`, default template page loads.

Stop with `Ctrl+C`.

- [ ] **Step 5: Verify test runner works**

```bash
npm test
```
Expected: "No test files found" — that's fine, it confirms Vitest is wired.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS + Vitest"
```

---

## Task 2: Define core types

**Files:**
- Create: `src/types.ts`

- [ ] **Step 1: Write types**

```ts
export type Voltage = 6 | 12 | 24;

export type Product = {
  id: string;
  name: string;
  brand: string;
  voltage: Voltage;
  ampHours: number;
  intakeCost: number;          // cents
  suggestedSalePrice: number;  // cents
  stockOnHand: number;
};

export type IntakeRecord = {
  id: string;
  productId: string;
  quantity: number;
  unitCost: number;            // cents
  timestamp: number;
};

export type SaleRecord = {
  id: string;
  productId: string;
  quantity: number;
  unitSalePrice: number;       // cents
  timestamp: number;
};
```

- [ ] **Step 2: Commit**

```bash
git add src/types.ts
git commit -m "feat(types): define Product, IntakeRecord, SaleRecord"
```

---

## Task 3: `lib/money.ts` (TDD)

**Files:**
- Create: `src/lib/money.ts`
- Test: `tests/money.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/money.test.ts`:
```ts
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
```

- [ ] **Step 2: Run tests, confirm failure**

```bash
npm test
```
Expected: tests fail with module-not-found error.

- [ ] **Step 3: Implement**

Create `src/lib/money.ts`:
```ts
export function formatRand(cents: number): string {
  const rand = cents / 100;
  return 'R' + rand.toLocaleString('en-ZA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function randToCents(input: string): number | null {
  const cleaned = input.trim().replace(/^R/i, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(parseFloat(cleaned) * 100);
  if (cents < 0) return null;
  return cents;
}
```

- [ ] **Step 4: Run tests, confirm pass**

```bash
npm test
```
Expected: all money tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/money.ts tests/money.test.ts
git commit -m "feat(money): cents <-> Rand formatting with tests"
```

---

## Task 4: `lib/date.ts` (TDD)

**Files:**
- Create: `src/lib/date.ts`
- Test: `tests/date.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/date.test.ts`:
```ts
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
```

- [ ] **Step 2: Run, confirm fail**

```bash
npm test
```

- [ ] **Step 3: Implement**

Create `src/lib/date.ts`:
```ts
export function dayStart(d: Date | number): number {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function dayEnd(d: Date | number): number {
  const date = new Date(d);
  date.setHours(23, 59, 59, 999);
  return date.getTime();
}

export function isSameDay(a: number, b: number): boolean {
  return dayStart(a) === dayStart(b);
}

export function formatDateISO(d: Date | number): string {
  const date = new Date(d);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
```

- [ ] **Step 4: Run, confirm pass**

- [ ] **Step 5: Commit**

```bash
git add src/lib/date.ts tests/date.test.ts
git commit -m "feat(date): day-bucket helpers with tests"
```

---

## Task 5: `lib/seed.ts` (TDD) — the 100 batteries

**Files:**
- Create: `src/lib/seed.ts`
- Test: `tests/seed.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/seed.test.ts`:
```ts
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
```

- [ ] **Step 2: Run, confirm fail**

- [ ] **Step 3: Implement**

Create `src/lib/seed.ts`:
```ts
import type { Product, Voltage } from '../types';

const BRANDS = ['Willard', 'Raylite', 'Exide', 'Bosch', 'ACDelco', 'Trojan', 'Powabloc', 'Sabat'];
const LINES = ['Standard', 'Heavy Duty', 'Premium'];
const AH_SIZES = [35, 40, 45, 55, 60, 65, 70, 75, 80, 90, 100, 105];
const VOLTAGES: Voltage[] = [6, 12, 24];

// Deterministic pseudo-random so demo data is consistent each seed.
let seedCounter = 1;
function rand(min: number, max: number): number {
  seedCounter = (seedCounter * 9301 + 49297) % 233280;
  const r = seedCounter / 233280;
  return Math.floor(min + r * (max - min + 1));
}

function intakeFor(ah: number): number {
  if (ah <= 45) return rand(65000, 90000);
  if (ah <= 75) return rand(95000, 140000);
  return rand(150000, 320000);
}

export function seedProducts(): Product[] {
  seedCounter = 1; // reset for determinism
  const products: Product[] = [];

  for (const brand of BRANDS) {
    for (const line of LINES) {
      for (const ah of AH_SIZES) {
        if (products.length >= 96) break;
        // Most products are 12V; sprinkle a few 6V and 24V.
        const voltage: Voltage = ah <= 45 && products.length % 9 === 0
          ? 6
          : ah >= 90 && products.length % 11 === 0
            ? 24
            : 12;
        const intake = intakeFor(ah);
        products.push({
          id: `${brand.toLowerCase().replace(/\s+/g, '')}-${ah}-${line.charAt(0).toLowerCase()}-${products.length}`,
          name: `${brand} ${line} ${voltage}V ${ah}Ah`,
          brand,
          voltage,
          ampHours: ah,
          intakeCost: intake,
          suggestedSalePrice: Math.round(intake * 1.4),
          stockOnHand: rand(5, 25),
        });
      }
    }
  }

  // Top up to exactly 100 with variants.
  while (products.length < 100) {
    const base = products[products.length - 50];
    const intake = base.intakeCost + rand(1000, 5000);
    products.push({
      ...base,
      id: `${base.id}-v${products.length}`,
      name: `${base.brand} ${base.name.split(' ').slice(1).join(' ')} +`,
      intakeCost: intake,
      suggestedSalePrice: Math.round(intake * 1.4),
      stockOnHand: rand(5, 25),
    });
  }

  // Force 5 products to low stock for demo realism.
  for (let i = 0; i < 5; i++) products[i * 17].stockOnHand = rand(1, 4);

  return products;
}
```

- [ ] **Step 4: Run, confirm pass**

- [ ] **Step 5: Commit**

```bash
git add src/lib/seed.ts tests/seed.test.ts
git commit -m "feat(seed): generate 100 car-battery products with tests"
```

---

## Task 6: `lib/storage.ts` (TDD)

**Files:**
- Create: `src/lib/storage.ts`
- Test: `tests/storage.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/storage.test.ts`:
```ts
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
```

- [ ] **Step 2: Run, confirm fail**

- [ ] **Step 3: Implement**

Create `src/lib/storage.ts`:
```ts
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
```

- [ ] **Step 4: Run, confirm pass**

- [ ] **Step 5: Commit**

```bash
git add src/lib/storage.ts tests/storage.test.ts
git commit -m "feat(storage): typed localStorage wrapper with pub-sub"
```

---

## Task 7: `lib/reports.ts` (TDD) — daily report logic

**Files:**
- Create: `src/lib/reports.ts`
- Test: `tests/reports.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/reports.test.ts`:
```ts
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
```

- [ ] **Step 2: Run, confirm fail**

- [ ] **Step 3: Implement**

Create `src/lib/reports.ts`:
```ts
import type { Product, SaleRecord } from '../types';
import { dayStart, dayEnd } from './date';

export type ReportLine = {
  product: Product;
  units: number;
  revenue: number;
  profit: number;
};

export type DailyReport = {
  date: Date;
  lines: ReportLine[];
  totalUnits: number;
  totalRevenue: number;
  totalProfit: number;
  bestSeller: ReportLine | null;
};

export function dailyReport(date: Date, sales: SaleRecord[], products: Product[]): DailyReport {
  const start = dayStart(date);
  const end = dayEnd(date);

  const todaysSales = sales.filter(s => s.timestamp >= start && s.timestamp <= end);

  const byProduct = new Map<string, SaleRecord[]>();
  for (const s of todaysSales) {
    const arr = byProduct.get(s.productId) ?? [];
    arr.push(s);
    byProduct.set(s.productId, arr);
  }

  const lines: ReportLine[] = [];
  for (const [productId, records] of byProduct) {
    const product = products.find(p => p.id === productId);
    if (!product) continue;
    const units = records.reduce((a, r) => a + r.quantity, 0);
    const revenue = records.reduce((a, r) => a + r.quantity * r.unitSalePrice, 0);
    const profit = records.reduce((a, r) => a + r.quantity * (r.unitSalePrice - product.intakeCost), 0);
    lines.push({ product, units, revenue, profit });
  }

  lines.sort((a, b) => b.units - a.units);

  return {
    date,
    lines,
    totalUnits: lines.reduce((a, l) => a + l.units, 0),
    totalRevenue: lines.reduce((a, l) => a + l.revenue, 0),
    totalProfit: lines.reduce((a, l) => a + l.profit, 0),
    bestSeller: lines[0] ?? null,
  };
}
```

- [ ] **Step 4: Run, confirm pass**

- [ ] **Step 5: Commit**

```bash
git add src/lib/reports.ts tests/reports.test.ts
git commit -m "feat(reports): daily report aggregation with tests"
```

---

## Task 8: Hooks (`useProducts`, `useSales`, `useIntakes`)

**Files:**
- Create: `src/hooks/useProducts.ts`, `useSales.ts`, `useIntakes.ts`

These wrap `storage` + subscribe to changes so the UI re-renders on writes.

- [ ] **Step 1: Write `useProducts`**

Create `src/hooks/useProducts.ts`:
```ts
import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import type { Product } from '../types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(() => storage.getProducts());
  useEffect(() => {
    return storage.subscribe(() => setProducts(storage.getProducts()));
  }, []);
  return {
    products,
    setProducts: (next: Product[]) => storage.setProducts(next),
  };
}
```

- [ ] **Step 2: Write `useSales`**

Create `src/hooks/useSales.ts`:
```ts
import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import type { SaleRecord } from '../types';

export function useSales() {
  const [sales, setSales] = useState<SaleRecord[]>(() => storage.getSales());
  useEffect(() => {
    return storage.subscribe(() => setSales(storage.getSales()));
  }, []);
  return {
    sales,
    addSale(sale: SaleRecord) {
      storage.setSales([...storage.getSales(), sale]);
    },
  };
}
```

- [ ] **Step 3: Write `useIntakes`**

Create `src/hooks/useIntakes.ts`:
```ts
import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import type { IntakeRecord } from '../types';

export function useIntakes() {
  const [intakes, setIntakes] = useState<IntakeRecord[]>(() => storage.getIntakes());
  useEffect(() => {
    return storage.subscribe(() => setIntakes(storage.getIntakes()));
  }, []);
  return {
    intakes,
    addIntake(intake: IntakeRecord) {
      storage.setIntakes([...storage.getIntakes(), intake]);
    },
  };
}
```

- [ ] **Step 4: Commit**

```bash
git add src/hooks
git commit -m "feat(hooks): products/sales/intakes with storage subscription"
```

---

## Task 9: Global styles (`styles.css`)

**Files:**
- Create: `src/styles.css`
- Modify: `src/main.tsx` (import the stylesheet)

- [ ] **Step 1: Write `styles.css`**

Create `src/styles.css`:
```css
:root {
  --bg: #06060a;
  --bg-card: rgba(255,255,255,0.025);
  --border: rgba(255,255,255,0.05);
  --text: #fff;
  --text-dim: rgba(255,255,255,0.6);
  --text-faint: rgba(255,255,255,0.3);
  --accent: #3b82f6;
  --accent-rgb: 59, 130, 246;
  --success: #10b981;
  --danger: #ef4444;
  --radius: 14px;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}

button {
  font-family: inherit;
  cursor: pointer;
  border: none;
}

input, select {
  font-family: inherit;
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 12px;
  color: var(--text);
  width: 100%;
}
input:focus, select:focus {
  outline: none;
  border-color: var(--accent);
}

.btn-primary {
  background: var(--accent);
  color: #fff;
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 600;
}
.btn-primary:hover { background: #2563eb; }

.layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  min-height: 100vh;
}
.sidebar {
  background: rgba(255,255,255,0.015);
  border-right: 1px solid var(--border);
  padding: 24px 16px;
}
.sidebar-brand { font-size: 1.2rem; font-weight: 800; margin-bottom: 24px; }
.nav-item {
  display: block;
  padding: 10px 14px;
  color: var(--text-dim);
  text-decoration: none;
  border-radius: 10px;
  margin-bottom: 4px;
}
.nav-item.active, .nav-item:hover {
  background: rgba(var(--accent-rgb),0.1);
  color: var(--accent);
}

.main { padding: 32px; }
.page-title { font-size: 1.8rem; font-weight: 800; margin-bottom: 8px; }
.page-subtitle { color: var(--text-faint); margin-bottom: 24px; }

.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; }
.stat-label { font-size: 0.75rem; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.5px; }
.stat-value { font-size: 1.6rem; font-weight: 800; margin-top: 4px; }

.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 12px 10px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
th { color: var(--text-faint); text-transform: uppercase; font-size: 0.72rem; letter-spacing: 0.5px; font-weight: 600; }
tr.low-stock td { background: rgba(239,68,68,0.06); }

.form { display: flex; flex-direction: column; gap: 14px; max-width: 480px; }
.form label { font-size: 0.85rem; color: var(--text-dim); }
.form .field { display: flex; flex-direction: column; gap: 6px; }
.form-error { color: var(--danger); font-size: 0.85rem; }

.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: #1a1a2e;
  border: 1px solid var(--border);
  padding: 12px 18px;
  border-radius: 12px;
  z-index: 100;
}

@media (max-width: 768px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { display: none; }
  .sidebar.open { display: block; position: fixed; inset: 0; z-index: 50; background: var(--bg); }
  .mobile-header { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--border); }
  .main { padding: 16px; }
}
@media (min-width: 769px) {
  .mobile-header { display: none; }
}

@media print {
  .sidebar, .mobile-header, .no-print { display: none !important; }
  .main { padding: 0; }
  body { background: #fff; color: #000; }
  .card, .stat-card { border: 1px solid #ccc; background: #fff; color: #000; }
}
```

- [ ] **Step 2: Import in main**

Modify `src/main.tsx` — add `import './styles.css';` near the top, remove any default Vite CSS imports.

- [ ] **Step 3: Commit**

```bash
git add src/styles.css src/main.tsx
git commit -m "style: base tokens, layout, table, form, mobile, print"
```

---

## Task 10: `Layout`, `Toast`, `ErrorBoundary` components

**Files:**
- Create: `src/components/Layout.tsx`, `Toast.tsx`, `ErrorBoundary.tsx`

- [ ] **Step 1: Write Layout**

Create `src/components/Layout.tsx`:
```tsx
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/stock', label: 'Stock' },
  { to: '/intake', label: 'Add Intake' },
  { to: '/sale', label: 'Record Sale' },
  { to: '/report', label: 'Daily Report' },
  { to: '/settings', label: 'Settings' },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="layout">
      <div className="mobile-header">
        <button onClick={() => setOpen(o => !o)} aria-label="Toggle menu">☰</button>
        <strong>Battery Stock</strong>
      </div>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">🔋 Battery Stock</div>
        <nav>
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
```

- [ ] **Step 2: Write Toast (provider + hook)**

Create `src/components/Toast.tsx`:
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type ToastCtx = { show: (msg: string) => void };
const Ctx = createContext<ToastCtx>({ show: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);

  const show = useCallback((m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 2500);
  }, []);

  return (
    <Ctx.Provider value={{ show }}>
      {children}
      {msg && <div className="toast">{msg}</div>}
    </Ctx.Provider>
  );
}

export function useToast() {
  return useContext(Ctx);
}
```

- [ ] **Step 3: Write ErrorBoundary**

Create `src/components/ErrorBoundary.tsx`:
```tsx
import { Component, type ReactNode } from 'react';
import { storage } from '../lib/storage';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State { return { error }; }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32 }}>
          <h1 className="page-title">Something went wrong</h1>
          <p className="page-subtitle">{this.state.error.message}</p>
          <button
            className="btn-primary"
            onClick={() => { storage.reset(); window.location.reload(); }}
          >
            Reset demo data and reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components
git commit -m "feat(components): Layout, Toast, ErrorBoundary"
```

---

## Task 11: `StatCard`, `ProductPicker`, `StockTable`

**Files:**
- Create: `src/components/StatCard.tsx`, `ProductPicker.tsx`, `StockTable.tsx`

- [ ] **Step 1: StatCard**

Create `src/components/StatCard.tsx`:
```tsx
type Props = { label: string; value: string };
export function StatCard({ label, value }: Props) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}
```

- [ ] **Step 2: ProductPicker**

Create `src/components/ProductPicker.tsx`:
```tsx
import { useMemo, useState } from 'react';
import type { Product } from '../types';

type Props = {
  products: Product[];
  value: string | null;
  onChange: (productId: string) => void;
};

export function ProductPicker({ products, value, onChange }: Props) {
  const [search, setSearch] = useState('');
  const filtered = useMemo(
    () => products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );
  const selected = products.find(p => p.id === value);

  return (
    <div>
      <input
        placeholder="Search batteries…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      <select
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        size={6}
        style={{ marginTop: 8 }}
      >
        <option value="" disabled>Select a product…</option>
        {filtered.map(p => (
          <option key={p.id} value={p.id}>
            {p.name} — {p.stockOnHand} in stock
          </option>
        ))}
      </select>
      {selected && (
        <div style={{ marginTop: 8, color: 'var(--text-faint)', fontSize: '0.85rem' }}>
          Currently in stock: {selected.stockOnHand}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: StockTable**

Create `src/components/StockTable.tsx`:
```tsx
import { useMemo, useState } from 'react';
import type { Product, SaleRecord } from '../types';
import { formatRand } from '../lib/money';
import { isSameDay } from '../lib/date';

type Props = { products: Product[]; sales: SaleRecord[] };

export function StockTable({ products, sales }: Props) {
  const [search, setSearch] = useState('');
  const now = Date.now();

  const rows = useMemo(() => {
    return products
      .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
      .map(p => {
        const productSales = sales.filter(s => s.productId === p.id);
        const soldToday = productSales
          .filter(s => isSameDay(s.timestamp, now))
          .reduce((a, s) => a + s.quantity, 0);
        const soldTotal = productSales.reduce((a, s) => a + s.quantity, 0);
        return { p, soldToday, soldTotal };
      });
  }, [products, sales, search, now]);

  return (
    <>
      <input
        placeholder="Search batteries…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: 16 }}
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>On hand</th>
              <th>Sold today</th>
              <th>Sold total</th>
              <th>Intake cost</th>
              <th>Suggested price</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, soldToday, soldTotal }) => (
              <tr key={p.id} className={p.stockOnHand < 5 ? 'low-stock' : ''}>
                <td>{p.name}</td>
                <td>{p.stockOnHand}</td>
                <td>{soldToday}</td>
                <td>{soldTotal}</td>
                <td>{formatRand(p.intakeCost)}</td>
                <td>{formatRand(p.suggestedSalePrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/StatCard.tsx src/components/ProductPicker.tsx src/components/StockTable.tsx
git commit -m "feat(components): StatCard, ProductPicker, StockTable"
```

---

## Task 12: `IntakePage`

**Files:**
- Create: `src/pages/IntakePage.tsx`

- [ ] **Step 1: Implement**

Create `src/pages/IntakePage.tsx`:
```tsx
import { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { useIntakes } from '../hooks/useIntakes';
import { ProductPicker } from '../components/ProductPicker';
import { formatRand, randToCents } from '../lib/money';
import { useToast } from '../components/Toast';

export function IntakePage() {
  const { products, setProducts } = useProducts();
  const { addIntake } = useIntakes();
  const { show } = useToast();
  const [productId, setProductId] = useState<string | null>(null);
  const [qty, setQty] = useState('');
  const [cost, setCost] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selected = products.find(p => p.id === productId);
  const costPlaceholder = selected ? `R${(selected.intakeCost / 100).toFixed(2)}` : 'R0.00';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const qtyNum = parseInt(qty, 10);
    if (!productId) return setError('Pick a product.');
    if (isNaN(qtyNum) || qtyNum <= 0) return setError('Quantity must be a positive whole number.');
    const cents = randToCents(cost);
    if (cents === null) return setError('Unit cost is invalid.');

    addIntake({
      id: crypto.randomUUID(),
      productId,
      quantity: qtyNum,
      unitCost: cents,
      timestamp: Date.now(),
    });

    setProducts(products.map(p =>
      p.id === productId
        ? { ...p, stockOnHand: p.stockOnHand + qtyNum, intakeCost: cents }
        : p
    ));

    show(`Added ${qtyNum} × ${selected!.name}`);
    setQty('');
    setCost('');
  }

  return (
    <>
      <h1 className="page-title">Add Intake</h1>
      <p className="page-subtitle">Record stock coming into the shop.</p>
      <form className="form" onSubmit={submit}>
        <div className="field">
          <label>Product</label>
          <ProductPicker products={products} value={productId} onChange={setProductId} />
        </div>
        <div className="field">
          <label>Quantity</label>
          <input type="number" value={qty} onChange={e => setQty(e.target.value)} min={1} />
        </div>
        <div className="field">
          <label>Unit cost (R)</label>
          <input
            value={cost}
            onChange={e => setCost(e.target.value)}
            placeholder={costPlaceholder}
          />
          {selected && <small style={{ color: 'var(--text-faint)' }}>Last known: {formatRand(selected.intakeCost)}</small>}
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn-primary" type="submit">Save Intake</button>
      </form>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/IntakePage.tsx
git commit -m "feat(intake): add intake page"
```

---

## Task 13: `SalePage`

**Files:**
- Create: `src/pages/SalePage.tsx`

- [ ] **Step 1: Implement**

Create `src/pages/SalePage.tsx`:
```tsx
import { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { useSales } from '../hooks/useSales';
import { ProductPicker } from '../components/ProductPicker';
import { formatRand, randToCents } from '../lib/money';
import { useToast } from '../components/Toast';

export function SalePage() {
  const { products, setProducts } = useProducts();
  const { addSale } = useSales();
  const { show } = useToast();
  const [productId, setProductId] = useState<string | null>(null);
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selected = products.find(p => p.id === productId);
  const pricePlaceholder = selected ? `R${(selected.suggestedSalePrice / 100).toFixed(2)}` : 'R0.00';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const qtyNum = parseInt(qty, 10);
    if (!selected) return setError('Pick a product.');
    if (isNaN(qtyNum) || qtyNum <= 0) return setError('Quantity must be a positive whole number.');
    if (qtyNum > selected.stockOnHand) return setError(`Only ${selected.stockOnHand} in stock.`);
    const cents = randToCents(price);
    if (cents === null) return setError('Sale price is invalid.');

    addSale({
      id: crypto.randomUUID(),
      productId: selected.id,
      quantity: qtyNum,
      unitSalePrice: cents,
      timestamp: Date.now(),
    });

    setProducts(products.map(p =>
      p.id === selected.id ? { ...p, stockOnHand: p.stockOnHand - qtyNum } : p
    ));

    show(`Sold ${qtyNum} × ${selected.name}`);
    setQty('');
    setPrice('');
  }

  return (
    <>
      <h1 className="page-title">Record Sale</h1>
      <p className="page-subtitle">Record a battery sold to a customer.</p>
      <form className="form" onSubmit={submit}>
        <div className="field">
          <label>Product</label>
          <ProductPicker products={products} value={productId} onChange={setProductId} />
        </div>
        <div className="field">
          <label>Quantity</label>
          <input type="number" value={qty} onChange={e => setQty(e.target.value)} min={1} />
        </div>
        <div className="field">
          <label>Unit sale price (R)</label>
          <input
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder={pricePlaceholder}
          />
          {selected && <small style={{ color: 'var(--text-faint)' }}>Suggested: {formatRand(selected.suggestedSalePrice)}</small>}
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn-primary" type="submit">Save Sale</button>
      </form>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/SalePage.tsx
git commit -m "feat(sale): record sale page with stock validation"
```

---

## Task 14: `StockPage` + `DashboardPage`

**Files:**
- Create: `src/pages/StockPage.tsx`, `src/pages/DashboardPage.tsx`

- [ ] **Step 1: StockPage**

Create `src/pages/StockPage.tsx`:
```tsx
import { useProducts } from '../hooks/useProducts';
import { useSales } from '../hooks/useSales';
import { StockTable } from '../components/StockTable';

export function StockPage() {
  const { products } = useProducts();
  const { sales } = useSales();
  return (
    <>
      <h1 className="page-title">Stock</h1>
      <p className="page-subtitle">All products with current on-hand and sales.</p>
      <StockTable products={products} sales={sales} />
    </>
  );
}
```

- [ ] **Step 2: DashboardPage**

Create `src/pages/DashboardPage.tsx`:
```tsx
import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useSales } from '../hooks/useSales';
import { StatCard } from '../components/StatCard';
import { dailyReport } from '../lib/reports';
import { formatRand } from '../lib/money';

export function DashboardPage() {
  const { products } = useProducts();
  const { sales } = useSales();
  const report = dailyReport(new Date(), sales, products);
  const lowStock = products.filter(p => p.stockOnHand < 5);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Today's snapshot.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/sale" className="btn-primary">+ Record Sale</Link>
          <Link to="/intake" className="btn-primary" style={{ background: 'var(--success)' }}>+ Add Intake</Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Units sold today" value={String(report.totalUnits)} />
        <StatCard label="Revenue today" value={formatRand(report.totalRevenue)} />
        <StatCard label="Profit today" value={formatRand(report.totalProfit)} />
        <StatCard label="Low stock" value={String(lowStock.length)} />
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 12 }}>Top sellers today</h3>
        {report.lines.length === 0 ? (
          <p style={{ color: 'var(--text-faint)' }}>No sales yet today.</p>
        ) : (
          <ul style={{ listStyle: 'none' }}>
            {report.lines.slice(0, 5).map(l => (
              <li key={l.product.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <strong>{l.product.name}</strong> — {l.units} units, {formatRand(l.revenue)}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Low stock ({lowStock.length})</h3>
        {lowStock.length === 0 ? (
          <p style={{ color: 'var(--text-faint)' }}>All products well stocked.</p>
        ) : (
          <ul style={{ listStyle: 'none' }}>
            {lowStock.slice(0, 10).map(p => (
              <li key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', color: 'var(--danger)' }}>
                {p.name} — {p.stockOnHand} left
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/pages/StockPage.tsx src/pages/DashboardPage.tsx
git commit -m "feat(pages): stock list + dashboard with today's report"
```

---

## Task 15: `ReportPage` (with print)

**Files:**
- Create: `src/pages/ReportPage.tsx`

- [ ] **Step 1: Implement**

Create `src/pages/ReportPage.tsx`:
```tsx
import { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { useSales } from '../hooks/useSales';
import { dailyReport } from '../lib/reports';
import { formatRand } from '../lib/money';
import { formatDateISO } from '../lib/date';

export function ReportPage() {
  const { products } = useProducts();
  const { sales } = useSales();
  const [dateStr, setDateStr] = useState(formatDateISO(new Date()));
  const date = new Date(dateStr);
  const report = dailyReport(date, sales, products);

  return (
    <>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h1 className="page-title">Daily Report</h1>
          <p className="page-subtitle">Pick a date to see the day's activity.</p>
        </div>
        <button className="btn-primary" onClick={() => window.print()}>Print</button>
      </div>

      <div className="no-print" style={{ marginBottom: 16 }}>
        <label>Date</label>
        <input
          type="date"
          value={dateStr}
          onChange={e => setDateStr(e.target.value)}
          style={{ maxWidth: 220, marginTop: 6 }}
        />
      </div>

      <h2 style={{ marginBottom: 12 }}>Report for {dateStr}</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Units sold</div>
          <div className="stat-value">{report.totalUnits}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Revenue</div>
          <div className="stat-value">{formatRand(report.totalRevenue)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Profit</div>
          <div className="stat-value">{formatRand(report.totalProfit)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Best seller</div>
          <div className="stat-value" style={{ fontSize: '1rem' }}>
            {report.bestSeller ? report.bestSeller.product.name : '—'}
          </div>
        </div>
      </div>

      <div className="table-wrap card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr><th>Product</th><th>Units</th><th>Revenue</th><th>Profit</th></tr>
          </thead>
          <tbody>
            {report.lines.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 32, color: 'var(--text-faint)' }}>No sales on this date.</td></tr>
            ) : report.lines.map(l => (
              <tr key={l.product.id}>
                <td>{l.product.name}</td>
                <td>{l.units}</td>
                <td>{formatRand(l.revenue)}</td>
                <td>{formatRand(l.profit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/ReportPage.tsx
git commit -m "feat(report): daily report page with print support"
```

---

## Task 16: `SettingsPage`

**Files:**
- Create: `src/pages/SettingsPage.tsx`

- [ ] **Step 1: Implement**

Create `src/pages/SettingsPage.tsx`:
```tsx
import { useState } from 'react';
import { storage } from '../lib/storage';

export function SettingsPage() {
  const [confirming, setConfirming] = useState(false);

  function reset() {
    storage.reset();
    setConfirming(false);
    alert('Demo data reset.');
  }

  return (
    <>
      <h1 className="page-title">Settings</h1>
      <p className="page-subtitle">Manage your data.</p>

      <div className="card" style={{ maxWidth: 480 }}>
        <h3 style={{ marginBottom: 8 }}>Reset demo data</h3>
        <p style={{ color: 'var(--text-faint)', marginBottom: 16 }}>
          Wipes all products, intakes, and sales, then re-seeds the 100 batteries.
          This cannot be undone.
        </p>
        {!confirming ? (
          <button className="btn-primary" style={{ background: 'var(--danger)' }} onClick={() => setConfirming(true)}>
            Reset demo data
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-primary" style={{ background: 'var(--danger)' }} onClick={reset}>
              Yes, reset everything
            </button>
            <button className="btn-primary" style={{ background: 'transparent', border: '1px solid var(--border)' }} onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/SettingsPage.tsx
git commit -m "feat(settings): reset demo data button with confirmation"
```

---

## Task 17: Wire up the router in `App.tsx`

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace App.tsx**

Replace `src/App.tsx`:
```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import { DashboardPage } from './pages/DashboardPage';
import { StockPage } from './pages/StockPage';
import { IntakePage } from './pages/IntakePage';
import { SalePage } from './pages/SalePage';
import { ReportPage } from './pages/ReportPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="stock" element={<StockPage />} />
              <Route path="intake" element={<IntakePage />} />
              <Route path="sale" element={<SalePage />} />
              <Route path="report" element={<ReportPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}
```

- [ ] **Step 2: Run dev server**

```bash
npm run dev
```
Expected: app opens, shows Dashboard with 4 stat cards (all zero, no sales yet), low-stock list populated from seed.

- [ ] **Step 3: Smoke test manually**

In the browser:
1. Go to `/stock` — see 100 batteries.
2. Go to `/intake` — pick any product, add 5 units at R900, save → toast appears.
3. Go to `/stock` — confirm that product's on-hand increased by 5.
4. Go to `/sale` — sell 2 units → toast appears.
5. Back to `/` — see 2 units sold today, non-zero revenue/profit.
6. Go to `/report` — see today's data; change date to yesterday → empty.
7. Go to `/settings` — click reset, confirm. App reloads with fresh seed.

- [ ] **Step 4: Run unit tests**

```bash
npm test
```
Expected: all green.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat: wire router with all pages + smoke-tested"
```

---

## Task 18: Mobile Playwright check + responsive polish

**Files:**
- Modify: `src/styles.css` (if needed)

- [ ] **Step 1: Start dev server**

```bash
npm run dev
```

- [ ] **Step 2: Open in browser at mobile viewport**

Chrome DevTools → toggle device toolbar → set to iPhone 12 / 390×844. Visit `http://localhost:5173`.

- [ ] **Step 3: Verify mobile**

Walk every page on mobile. Confirm: hamburger toggles sidebar, stat cards wrap to 2x2 then 1-col, table scrolls horizontally without breaking layout, forms stack and stay readable.

- [ ] **Step 4: If anything's broken, fix in styles.css**

Add targeted overrides. Re-verify.

- [ ] **Step 5: Commit any styling fixes**

```bash
git add src/styles.css
git commit -m "fix(mobile): responsive polish after manual testing"
```

(If no fixes needed: skip this commit.)

---

## Task 19: Initial GitHub repo + collaborator-ready

**Files:**
- Create: `README.md` at project root

- [ ] **Step 1: Write README**

Create `README.md`:
```markdown
# Battery Stock Tracker

A small stock intake / sales tracker for car batteries — React + TypeScript, persisted in browser localStorage.

## Features

- 100 pre-seeded car batteries (SA brands & realistic specs)
- Record intakes and sales with profit calculation
- Dashboard with today's stats and low-stock alerts
- Daily report with print support
- Mobile-responsive dark UI

## Run locally

```bash
npm install
npm run dev
```

## Test

```bash
npm test
```

## Stack

React 18 · Vite · TypeScript · React Router · Vitest · CSS

## License

MIT
```

- [ ] **Step 2: Commit README**

```bash
git add README.md
git commit -m "docs: add README"
```

- [ ] **Step 3: Create GitHub repo and push**

```bash
gh repo create battery-stock-tracker --public --description "React + TS stock tracker for a car-battery shop. localStorage demo." --source=. --push
```
Expected: `https://github.com/ezechias1/battery-stock-tracker` exists; main branch pushed.

- [ ] **Step 4: (Manual) Add collaborator on GitHub**

User does this themselves in the browser: GitHub repo → Settings → Collaborators → Add people → invite by username/email.

---

## Task 20: Deploy to Vercel

**Files:**
- Create: `vercel.json`

- [ ] **Step 1: Create `vercel.json`**

Without this file, hitting `https://battery-stock-tracker.vercel.app/stock` directly returns 404 — Vercel needs an explicit rewrite to send all paths to `/index.html` so React Router can handle them client-side.

Create `vercel.json`:
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

- [ ] **Step 2: Commit**

```bash
git add vercel.json
git commit -m "chore: vercel SPA rewrite config"
git push
```

- [ ] **Step 3: Link Vercel project**

```bash
vercel link
```
Pick the personal scope, confirm "battery-stock-tracker" as the project name.

- [ ] **Step 4: Deploy preview**

```bash
vercel
```
Expected: a preview URL like `https://battery-stock-tracker-xxxx.vercel.app`.

- [ ] **Step 5: Smoke-test the preview**

Open the URL, confirm app loads, navigate every page directly via URL (not just clicks — type `/stock`, `/sale` in the address bar), record a sale, check the daily report.

- [ ] **Step 6: Promote to production**

```bash
vercel --prod
```
Expected: `https://battery-stock-tracker.vercel.app` live.

---

## Done

The app is live on Vercel, the repo is on GitHub with collaborators set up, and 100 seeded batteries are ready to demo. Future enhancements (Supabase swap, barcode input, multi-user, supplier records) are out of scope for v1 — each gets its own spec.
