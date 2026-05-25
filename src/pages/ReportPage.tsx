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
