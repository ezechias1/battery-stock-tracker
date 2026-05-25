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
