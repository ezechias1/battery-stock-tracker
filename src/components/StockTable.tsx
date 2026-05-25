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
