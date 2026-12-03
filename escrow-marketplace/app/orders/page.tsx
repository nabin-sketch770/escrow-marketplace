'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { getBlockchainOrders } from '@/lib/Escrow';

type BlockchainOrder = {
  orderId: number;
  buyer: string;
  seller: string;
  amount: bigint;
};

export default function Orders() {
  const [orders, setOrders] = useState<BlockchainOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getBlockchainOrders();
        setOrders(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load blockchain orders.');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="container py-10">
        <h1 className="text-4xl font-black">My Orders</h1>

        <div className="card p-10 mt-5 text-center muted">
          Loading blockchain orders...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container py-10">
        <h1 className="text-4xl font-black">My Orders</h1>

        <div className="card p-10 mt-5 text-center text-red-400">
          {error}
        </div>
      </main>
    );
  }

  return (
    <main className="container py-10">
      <h1 className="text-4xl font-black">My Orders</h1>

      <p className="muted mt-2">
        Orders loaded directly from the Escrow smart contract.
      </p>

      {!orders.length ? (
        <div className="card p-10 mt-5 text-center muted">
          No blockchain orders found.
        </div>
      ) : (
        <div className="space-y-4 mt-5">
          {orders.map((order) => (
            <div
              key={order.orderId}
              className="card overflow-hidden"
            >
              <div className="p-5 border-b border-white/10 flex justify-between">
                <div>
                  <b>Order #{order.orderId}</b>

                  <div className="muted text-sm">
                    Blockchain Escrow Order
                  </div>
                </div>

                <Badge tone="violet">
                  Blockchain
                </Badge>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <span className="muted text-sm">
                    Buyer
                  </span>

                  <div className="font-mono text-sm break-all">
                    {order.buyer}
                  </div>
                </div>

                <div>
                  <span className="muted text-sm">
                    Seller
                  </span>

                  <div className="font-mono text-sm break-all">
                    {order.seller}
                  </div>
                </div>

                <div>
                  <span className="muted text-sm">
                    Amount
                  </span>

                  <div className="font-semibold">
                    {order.amount.toString()} wei
                  </div>
                </div>

                <Link
                  href={`/orders/${order.orderId}`}
                  className="btn btn-secondary w-fit"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}