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
