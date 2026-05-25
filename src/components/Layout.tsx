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

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="16" height="10" rx="2" />
      <line x1="20" y1="11" x2="20" y2="13" />
      <line x1="6" y1="10" x2="6" y2="14" />
      <line x1="10" y1="10" x2="10" y2="14" />
      <line x1="14" y1="10" x2="14" y2="14" />
    </svg>
  );
}

export function Layout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="layout">
      <div className="mobile-header">
        <button
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle menu"
          style={{ background: 'transparent', color: 'var(--text)', display: 'flex', alignItems: 'center', padding: 4 }}
        >
          <MenuIcon />
        </button>
        <strong>Battery Stock</strong>
      </div>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)' }}>
          <BatteryIcon />
          <span>Battery Stock</span>
        </div>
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
