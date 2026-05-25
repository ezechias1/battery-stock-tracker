import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import type { SaleRecord } from '../types';

export function useSales() {
  const [sales, setSales] = useState<SaleRecord[]>(() => storage.getSales());
  useEffect(() => {
    return storage.subscribe(() => setSales(storage.getSales()));
  }, []);
  return {
    sales,
    addSale(sale: SaleRecord) {
      storage.setSales([...storage.getSales(), sale]);
    },
  };
}
