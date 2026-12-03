'use client';
import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { Product } from '@/types/ecommerce';
import { getProducts } from '@/lib/store';
import { ProductGrid } from '@/components/product/ProductGrid';
import { useSearchParams } from 'next/navigation';

const categories=['All categories','Electronics','Computers','Accessories','Software','Gaming','Digital Products','Services'];
export default function Marketplace(){
 const params=useSearchParams();
 const [all,setAll]=useState<Product[]>([]); const [query,setQuery]=useState(params.get('q')||''); const [category,setCategory]=useState(params.get('category')||'All categories');
 const [min,setMin]=useState(''); const [max,setMax]=useState(''); const [sort,setSort]=useState('Featured');
 useEffect(()=>setAll(getProducts()),[]);
 useEffect(()=>{setQuery(params.get('q')||'');setCategory(params.get('category')||'All categories')},[params]);
 const filtered=useMemo(()=>{let list=all.filter(p=>(!query||`${p.name} ${p.description} ${p.seller.name}`.toLowerCase().includes(query.toLowerCase()))&&(category==='All categories'||p.category===category)&&(!min||p.price>=Number(min))&&(!max||p.price<=Number(max))); if(sort==='Price Low to High')list.sort((a,b)=>a.price-b.price); if(sort==='Price High to Low')list.sort((a,b)=>b.price-a.price); if(sort==='Newest')list=[...list].reverse(); return list},[all,query,category,min,max,sort]);
 const reset=()=>{setQuery('');setCategory('All categories');setMin('');setMax('');setSort('Featured')};
 return <main className="container py-10"><div className="mb-8"><p className="text-violet-300 text-sm font-bold">MARKETPLACE</p><h1 className="text-4xl font-black mt-1">Find products you can trust</h1><p className="muted mt-2">Browse marketplace inventory with escrow-ready order flows.</p></div><div className="grid lg:grid-cols-[240px_1fr] gap-7"><aside className="card p-5 h-fit space-y-5"><div className="flex justify-between items-center"><b>Filters</b><button title="Reset filters" onClick={reset} className="p-2 rounded-lg hover:bg-slate-800"><RotateCcw size={18}/></button></div><label className="text-sm muted">Category<select value={category} onChange={e=>setCategory(e.target.value)} className="input mt-2">{categories.map(c=><option key={c}>{c}</option>)}</select></label><div className="text-sm muted">Price range<div className="grid grid-cols-2 gap-2 mt-2"><input value={min} onChange={e=>setMin(e.target.value)} type="number" min="0" className="input" placeholder="Min"/><input value={max} onChange={e=>setMax(e.target.value)} type="number" min="0" className="input" placeholder="Max"/></div></div><div className="text-xs muted flex items-center gap-2"><SlidersHorizontal size={14}/> Filters update products instantly.</div></aside><section><div className="flex flex-col sm:flex-row gap-3 mb-5"><div className="relative flex-1"><Search className="absolute left-3 top-3 text-slate-500" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} className="input pl-10" placeholder="Search products..."/></div><select value={sort} onChange={e=>setSort(e.target.value)} className="input sm:w-52"><option>Featured</option><option>Price Low to High</option><option>Price High to Low</option><option>Newest</option></select></div><div className="text-sm muted mb-4">{filtered.length} product{filtered.length===1?'':'s'} found</div><ProductGrid products={filtered}/></section></div></main>
}
