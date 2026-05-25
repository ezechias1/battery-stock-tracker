import { useProducts } from '../hooks/useProducts';
import { useSales } from '../hooks/useSales';
import { StockTable } from '../components/StockTable';

export function StockPage() {
  const { products } = useProducts();
  const { sales } = useSales();
  return (
    <>
      <h1 className="page-title">Stock</h1>
      <p className="page-subtitle">All products with current on-hand and sales.</p>
      <StockTable products={products} sales={sales} />
    </>
  );
}
