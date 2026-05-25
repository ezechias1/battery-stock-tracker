import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import type { Product } from '../types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(() => storage.getProducts());
  useEffect(() => {
    return storage.subscribe(() => setProducts(storage.getProducts()));
  }, []);
  return {
    products,
    setProducts: (next: Product[]) => storage.setProducts(next),
  };
}
