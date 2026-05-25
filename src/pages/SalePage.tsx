import { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { useSales } from '../hooks/useSales';
import { ProductPicker } from '../components/ProductPicker';
import { formatRand, randToCents } from '../lib/money';
import { useToast } from '../components/Toast';

export function SalePage() {
  const { products, setProducts } = useProducts();
  const { addSale } = useSales();
  const { show } = useToast();
  const [productId, setProductId] = useState<string | null>(null);
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selected = products.find(p => p.id === productId);
  const pricePlaceholder = selected ? `R${(selected.suggestedSalePrice / 100).toFixed(2)}` : 'R0.00';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const qtyNum = parseInt(qty, 10);
    if (!selected) return setError('Pick a product.');
    if (isNaN(qtyNum) || qtyNum <= 0) return setError('Quantity must be a positive whole number.');
    if (qtyNum > selected.stockOnHand) return setError(`Only ${selected.stockOnHand} in stock.`);
    const cents = randToCents(price);
    if (cents === null) return setError('Sale price is invalid.');

    addSale({
      id: crypto.randomUUID(),
      productId: selected.id,
      quantity: qtyNum,
      unitSalePrice: cents,
      timestamp: Date.now(),
    });

    setProducts(products.map(p =>
      p.id === selected.id ? { ...p, stockOnHand: p.stockOnHand - qtyNum } : p
    ));

    show(`Sold ${qtyNum} × ${selected.name}`);
    setQty('');
    setPrice('');
  }

  return (
    <>
      <h1 className="page-title">Record Sale</h1>
      <p className="page-subtitle">Record a battery sold to a customer.</p>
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
          <label>Unit sale price (R)</label>
          <input
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder={pricePlaceholder}
          />
          {selected && <small style={{ color: 'var(--text-faint)' }}>Suggested: {formatRand(selected.suggestedSalePrice)}</small>}
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn-primary" type="submit">Save Sale</button>
      </form>
    </>
  );
}
