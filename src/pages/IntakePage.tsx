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
