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
