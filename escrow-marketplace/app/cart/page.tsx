'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import { money } from '@/lib/utils';
import { getCart, removeFromCart, updateCartQuantity } from '@/lib/store';
import { CartItem } from '@/types/ecommerce';
import { useEffect, useState } from 'react';

export default function Cart() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => setItems(getCart()), []);

  const change = (id: string, q: number) => {
    updateCartQuantity(id, q);
    setItems(getCart());
  };

  const remove = (id: string) => {
    removeFromCart(id);
    setItems(getCart());
  };

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const total = subtotal + (items.length ? 11 : 0);

  return (
    <main className="container py-10">
      <h1 className="text-4xl font-black">Shopping Cart</h1>
      <p className="muted mt-2">Your cart is stored locally in this browser.</p>

      {!items.length ? (
        <div className="card p-12 mt-8 text-center">
          <ShoppingCart className="mx-auto text-slate-500" size={42} />
          <h2 className="font-bold text-xl mt-4">Your cart is empty</h2>
          <p className="muted mt-2">Add a product from the marketplace to continue.</p>
          <Link href="/marketplace" className="btn btn-primary mt-6">
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_360px] gap-7 mt-8">
          {/* Cart Items List */}
          <div className="card p-5 space-y-5">
            {items.map((i) => (
              <div
                key={i.product.id}
                className="flex gap-4 items-center border-b border-slate-800 pb-5 last:border-0 last:pb-0"
              >
                <img
                  src={i.product.image}
                  className="w-24 h-24 rounded-lg object-cover"
                  alt=""
                />
                <div className="flex-1">
                  <b>{i.product.name}</b>
                  <div className="muted text-sm">
                    {money(i.product.price)} · {i.product.cryptoPrice}
                  </div>
                  <div className="flex gap-2 mt-3 items-center">
                    <button
                      className="btn btn-secondary p-2"
                      onClick={() =>
                        change(i.product.id, Math.max(1, i.quantity - 1))
                      }
                    >
                      <Minus size={15} />
                    </button>
                    <span>{i.quantity}</span>
                    <button
                      className="btn btn-secondary p-2"
                      onClick={() =>
                        change(
                          i.product.id,
                          Math.min(i.product.stock, i.quantity + 1)
                        )
                      }
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => remove(i.product.id)}
                  className="text-red-300"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* Payment Summary Sidebar */}
          <div className="card p-5 space-y-3 h-fit">
            <h2 className="font-bold text-lg">Payment Summary</h2>
            <div className="flex justify-between muted">
              <span>Product total</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="flex justify-between muted">
              <span>Estimated shipping</span>
              <span>$8.00</span>
            </div>
            <div className="flex justify-between muted">
              <span>Platform fee</span>
              <span>$3.00</span>
            </div>
            <div className="border-t border-slate-700 pt-3 flex justify-between font-black">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
            <div className="text-sm text-cyan-300">
              Payment will be made using cryptocurrency.
            </div>
            <Link href="/checkout" className="btn btn-primary w-full">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}