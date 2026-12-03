'use client';
import Link from 'next/link';
import { ShoppingCart, Star, Check } from 'lucide-react';
import { Product } from '@/types/ecommerce';
import { money } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { addToCart } from '@/lib/store';
import { useState } from 'react';

export function ProductCard({product}:{product:Product}){
 const [added,setAdded]=useState(false);
 const add=()=>{addToCart(product);setAdded(true);setTimeout(()=>setAdded(false),1200)};
 return <article className="card overflow-hidden group">
  <Link href={`/product/${product.id}`}><img src={product.image} alt={product.name} className="w-full h-48 object-cover group-hover:scale-[1.02] transition"/></Link>
  <div className="p-4 space-y-3">
   <div className="flex justify-between gap-2"><Badge tone="violet">{product.category}</Badge><span className="text-xs text-green-300">{product.stock>0?'In stock':'Out of stock'}</span></div>
   <Link href={`/product/${product.id}`} className="font-bold block hover:text-cyan-300">{product.name}</Link>
   <p className="text-sm muted line-clamp-2">{product.description}</p>
   <div className="flex items-center gap-1 text-sm"><Star size={14} className="fill-amber-400 text-amber-400"/>{product.rating} <span className="muted">({product.reviews})</span></div>
   <div className="flex items-end justify-between"><div><div className="font-black text-lg">{money(product.price)}</div><div className="text-xs muted">{product.cryptoPrice}</div></div><button disabled={!product.stock} onClick={add} className="btn btn-primary text-sm disabled:opacity-40">{added?<Check size={15}/>:<ShoppingCart size={15}/>} {added?'Added':'Add'}</button></div>
   <div className="text-xs muted">Sold by <span className="text-slate-200">{product.seller.name}</span></div>
  </div>
 </article>
}
