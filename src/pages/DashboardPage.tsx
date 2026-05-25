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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
        <div style={{ flex: '1 1 auto', minWidth: 0 }}>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Today's snapshot.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/sale" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>+ Record Sale</Link>
          <Link to="/intake" className="btn-primary" style={{ background: 'var(--success)', whiteSpace: 'nowrap' }}>+ Add Intake</Link>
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
