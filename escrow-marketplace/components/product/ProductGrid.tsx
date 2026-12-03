'use client';
import { useEffect, useState } from 'react';
import { Product } from '@/types/ecommerce';
import { getProducts } from '@/lib/store';
import { ProductCard } from './ProductCard';

export function ProductGrid({ products: provided }: { products?: Product[] }) {
  const [products, setProducts] = useState<Product[]>(provided || []);
  useEffect(() => { if (!provided) setProducts(getProducts()); }, [provided]);
  const list = provided || products;
  if (!list.length) return <div className="card p-10 text-center muted">No products match your filters.</div>;
  return <div className="grid-auto">{list.map(p => <ProductCard key={p.id} product={p} />)}</div>;
}
