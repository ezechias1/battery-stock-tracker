# Battery Stock Tracker — Design

**Date:** 2026-05-25
**Author:** Ezechias Mulamba
**Status:** Approved

## Purpose

A web-based stock intake and sales tracker for a car-battery retail shop. Records incoming stock (intake) and outgoing stock (sales), shows current inventory, and produces a daily report of activity. Built as a portfolio piece and as a usable demo for a battery shop.

## Scope

- Single-user, single-device. No accounts, no login, no shared data across devices.
- 100 pre-seeded car-battery products with realistic SA-market data.
- Tracks intakes (with unit cost), sales (with unit sale price and computed profit), and current stock on hand.
- Daily report by selected date — revenue, profit, best sellers.
- Resettable demo data for clean restarts.

**Out of scope (v1):**
- Multi-user / shared inventory.
- Supplier management, purchase orders, customer accounts.
- Barcode scanning, receipt printing (beyond browser-print of the daily report).
- Tax handling.

## Stack

- **React 18** + **Vite** + **TypeScript** — consistent with the existing BudgetWise-React portfolio project.
- **React Router** for client-side navigation.
- **Plain CSS** (no Tailwind, no UI library) — dark theme, Inter font, matching BudgetWise aesthetic.
- **localStorage** for persistence. No backend, no database, no auth.
- **Vercel** for deployment. **GitHub** for source + collaborators.

## Data Model

All data persisted in localStorage under three keys:

```ts
// stock.products
type Product = {
  id: string;                   // e.g. "wld-638"
  name: string;                 // "Willard 638 12V 60Ah"
  brand: string;                // "Willard"
  voltage: 6 | 12 | 24;
  ampHours: number;
  intakeCost: number;           // in cents (R)
  suggestedSalePrice: number;   // in cents — defaults to intakeCost * 1.4
  stockOnHand: number;          // current units in shop
};

// stock.intakes
type IntakeRecord = {
  id: string;
  productId: string;
  quantity: number;
  unitCost: number;             // cost at the time of this intake (in cents)
  timestamp: number;            // ms since epoch
};

// stock.sales
type SaleRecord = {
  id: string;
  productId: string;
  quantity: number;
  unitSalePrice: number;        // sale price at the time (in cents)
  timestamp: number;
};
```

**Rationale for storing money as cents (integers):** JavaScript floats are unsafe for money (`0.1 + 0.2 !== 0.3`). Cents-as-integers is the standard fix. Formatting to `R950.00` happens only at the display layer.

**Rationale for `unitCost` on each intake record:** Cost prices change over time. Storing the cost on each intake preserves history; the `intakeCost` on the product itself reflects the *latest* known cost (and seeds the form for the next intake).

## Pages

### `/` — Dashboard
- Four stat cards: **Units sold today**, **Revenue today**, **Profit today**, **Low-stock products** (count of products with `stockOnHand < 5`).
- "Top 5 best-sellers today" list.
- "Low stock" list (products under 5 units), sorted by stock ascending.
- Two prominent action buttons in the header: **Record Sale** and **Add Intake** (routes to `/sale` and `/intake`).

### `/stock` — Stock list
- Search box (filters by product name or brand).
- Sortable table. Columns: **Product**, **On hand**, **Sold today**, **Sold total**, **Intake cost**, **Suggested price**.
- Row click → expand quick-actions: `Sell 1`, `Intake 1`, `Edit defaults` (lets you change the suggested sale price).
- Low-stock rows highlighted (red border or background tint).

### `/intake` — Add intake
- Product picker (searchable dropdown of all 100 products).
- Quantity field (positive integer).
- Unit cost field (in Rand, pre-fills with the product's current `intakeCost`).
- **Save Intake** button → appends an `IntakeRecord`, updates product `stockOnHand` and `intakeCost` (latest cost wins), toast confirmation, form resets for the next entry.

### `/sale` — Record sale
- Same shape as intake.
- Unit sale price pre-fills with `suggestedSalePrice`.
- Validation: cannot sell more units than `stockOnHand`. Error toast if violated.
- **Save Sale** button → appends a `SaleRecord`, decrements `stockOnHand`, toast confirmation, form resets.

### `/report` — Daily report
- Date picker (defaults to today).
- Summary: total units sold, total revenue, total profit, average sale price.
- Table: **Product**, **Units sold**, **Revenue**, **Profit** for the selected day.
- "Best seller of the day" callout.
- **Print** button — triggers `window.print()`; print-only CSS hides the nav/buttons so the printable page is clean.

### `/settings` — Settings (minimal)
- **Reset demo data** button (with confirmation modal) — clears all three localStorage keys and re-seeds products.

## Demo Data: the 100 batteries

Seeded programmatically on first run (if `stock.products` is empty), so the seed code lives in `src/lib/seed.ts` and runs once.

**Composition:**
- 8 brands: Willard, Raylite, Exide, Bosch, ACDelco, Trojan, Powabloc, Sabat.
- 3 voltages: 6V, 12V (majority), 24V.
- ~12 amp-hour sizes: 35, 40, 45, 55, 60, 65, 70, 75, 80, 90, 100, 105 Ah.
- 3 product lines per brand: Standard, Heavy Duty, Premium.
- Round to exactly 100 SKUs by including popular variants.

**Cost ranges (intake, in cents):**
- 35–45 Ah → 65000 – 90000 (R650–R900)
- 55–75 Ah → 95000 – 140000 (R950–R1,400)
- 80–105 Ah → 150000 – 320000 (R1,500–R3,200)

**Suggested sale price:** `intakeCost * 1.4` (40% markup, typical SA auto retail).

**Initial stock:** randomized 5–25 units per product. Approximately 5 products pre-set to `stockOnHand < 5` so the low-stock alert is populated on first view.

## Daily Report — derivation logic

```ts
function dailyReport(date: Date, sales: SaleRecord[], products: Product[]) {
  const dayStart = new Date(date).setHours(0,0,0,0);
  const dayEnd   = new Date(date).setHours(23,59,59,999);

  const todaysSales = sales.filter(s => s.timestamp >= dayStart && s.timestamp <= dayEnd);

  const byProduct = groupBy(todaysSales, s => s.productId);

  return Object.entries(byProduct).map(([productId, records]) => {
    const product = products.find(p => p.id === productId)!;
    const units   = sum(records, r => r.quantity);
    const revenue = sum(records, r => r.quantity * r.unitSalePrice);
    const profit  = sum(records, r => r.quantity * (r.unitSalePrice - product.intakeCost));
    return { product, units, revenue, profit };
  });
}
```

The dashboard's "today" stats use the same function with `date = new Date()`.

## Architecture & file structure

```
src/
  main.tsx
  App.tsx                  # router + layout shell
  components/
    Layout.tsx             # sidebar + mobile header (ports BW pattern)
    StockTable.tsx
    ProductPicker.tsx
    StatCard.tsx
    Toast.tsx
  pages/
    DashboardPage.tsx
    StockPage.tsx
    IntakePage.tsx
    SalePage.tsx
    ReportPage.tsx
    SettingsPage.tsx
  lib/
    storage.ts             # typed wrapper around localStorage
    seed.ts                # 100-battery generator
    money.ts               # cents <-> "R0.00" formatting
    date.ts                # day-bucket helpers
  hooks/
    useProducts.ts         # subscribes to product changes
    useSales.ts
    useIntakes.ts
  types.ts
  styles.css
```

**Storage layer** (`src/lib/storage.ts`) is the single boundary between domain code and `localStorage`. It exposes typed read/write/subscribe operations. Hooks subscribe to changes so the UI re-renders when other tabs (or other components) mutate the store.

## Error handling

- Form validation runs on submit; errors surfaced as inline messages + a toast.
- Storage layer wraps reads/writes in `try/catch`; on JSON parse failure it falls back to seed data and shows a "Storage corrupted — reset done" toast.
- React `ErrorBoundary` at the layout level catches any render error and shows a recovery screen with a "Reset demo data" link.

## Testing

- **Manual via Playwright in mobile + desktop viewports** before each deploy (matches existing portfolio workflow).
- Unit tests for `lib/seed.ts`, `lib/money.ts`, `lib/date.ts`, and the daily-report derivation function (these are pure, easy to test).
- No tests for components in v1 (kept lean; the user is junior and this is a portfolio project — over-testing is a YAGNI risk).

## Deployment

- GitHub repo: `battery-stock-tracker` (public).
- Vercel project linked to the repo; pushes to `main` auto-deploy.
- Domain: `battery-stock-tracker.vercel.app` (default Vercel subdomain).

## Open questions

None at design time. Any new decisions during implementation will be captured in the implementation plan, not by silently expanding scope.
