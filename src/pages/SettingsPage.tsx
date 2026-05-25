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
