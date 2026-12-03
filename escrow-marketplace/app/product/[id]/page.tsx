'use client';

import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import { Minus, Plus, ShieldCheck, Star, ShoppingCart, Check } from 'lucide-react';
import { getProducts, addToCart } from '@/lib/store';
import { EscrowStatus } from '@/components/escrow/EscrowStatus';
import { Badge } from '@/components/ui/Badge';
import { money } from '@/lib/utils';
import { useEffect, useState } from 'react';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [p, setP] = useState<any>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setP(getProducts().find((x) => x.id === id) || null);
  }, [id]);

  if (!p) {
    return (
      <main className="container py-20">
        <div className="card p-10 text-center">Product not found.</div>
      </main>
    );
  }

  const add = () => {
    addToCart(p, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const buy = () => {
    addToCart(p, qty);
    router.push('/checkout');
  };

  return (
    <main className="container py-10">
      {/* Breadcrumb Section */}
      <div className="text-sm muted mb-6">
        <Link href="/marketplace">Marketplace</Link> / {p.name}
      </div>

      {/* Main Product Section */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Product Images Gallery */}
        <div>
          <img
            src={p.image}
            className="w-full h-[430px] object-cover rounded-2xl border border-slate-800"
            alt={p.name}
          />
          <div className="grid grid-cols-4 gap-3 mt-3">
            {[p.image, p.image, p.image, p.image].map((x: string, i: number) => (
              <img
                key={i}
                src={x}
                className="h-20 w-full object-cover rounded-lg border border-slate-800"
                alt=""
              />
            ))}
          </div>
        </div>

        {/* Product Details & Actions */}
        <div className="space-y-5">
          <Badge tone="violet">{p.category}</Badge>
          <h1 className="text-4xl font-black">{p.name}</h1>
          
          <div className="flex gap-2 items-center">
            <Star className="text-amber-400 fill-amber-400" size={18} />
            {p.rating} <span className="muted">({p.reviews} reviews)</span>
          </div>

          <div>
            <div className="text-3xl font-black">{money(p.price)}</div>
            <div className="muted">{p.cryptoPrice}</div>
          </div>

          <div className="text-green-300 text-sm">{p.stock} units available</div>

          {/* Quantity & Buy Buttons */}
          <div className="flex gap-3">
            <div className="btn btn-secondary flex items-center gap-3">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>
                <Minus size={15} />
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(p.stock, qty + 1))}>
                <Plus size={15} />
              </button>
            </div>
            
            <button onClick={add} className="btn btn-primary flex-1 flex items-center justify-center gap-2">
              {added ? <Check size={17} /> : <ShoppingCart size={17} />}
              {added ? 'Added to Cart' : 'Add to Cart'}
            </button>
            
            <button onClick={buy} className="btn btn-secondary">
              Buy Now
            </button>
          </div>

          {/* Escrow Protection Info Card */}
          <div className="card p-5">
            <div className="flex gap-3">
              <ShieldCheck className="text-cyan-300 shrink-0" />
              <div>
                <b>Escrow Protection</b>
                <p className="muted text-sm mt-1">
                  Your payment will be securely held in escrow until the order is successfully completed.
                </p>
              </div>
            </div>
            <div className="text-xs muted mt-4">
              Buyer Pays → Escrow Holds Funds → Seller Ships → Buyer Confirms → Seller Gets Paid
            </div>
          </div>

          {/* Seller Info Card */}
          <div className="card p-5">
            <b>Seller: {p.seller.name}</b>
            <div className="muted text-sm mt-2">
              ★ {p.seller.rating} · {p.seller.completedOrders} completed orders · {p.seller.verified ? 'Verified seller' : 'Seller profile'}
            </div>
          </div>
        </div>
      </div>

      {/* Description & Specifications Section */}
      <div className="grid lg:grid-cols-[1fr_360px] gap-7 mt-10">
        <div className="card p-6">
          <h2 className="text-xl font-bold">Product details</h2>
          <p className="muted mt-3">{p.description}</p>

          <h3 className="font-bold mt-6">Specifications</h3>
          <ul className="list-disc list-inside muted mt-2 space-y-1">
            {p.specs.map((s: string) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          <h3 className="font-bold mt-6">Shipping & return</h3>
          <p className="muted mt-2">
            Standard tracked shipping. Returns are handled according to the seller policy shown at checkout.
          </p>
        </div>

        <EscrowStatus status="PAID" />
      </div>
    </main>
  );
}