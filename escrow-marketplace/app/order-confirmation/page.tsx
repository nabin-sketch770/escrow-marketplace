'use client';

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { formatEther } from 'ethers';

import { getOrderFromBlockchain } from '@/lib/Escrow';

export default function Confirmation() {
  const params = useSearchParams();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const id = params.get('id');

        if (id === null) {
          throw new Error('No blockchain order ID was provided.');
        }

        const orderId = Number(id);

        if (!Number.isInteger(orderId) || orderId < 0) {
          throw new Error('Invalid blockchain order ID.');
        }

        const blockchainOrder =
          await getOrderFromBlockchain(orderId);

        if (!blockchainOrder) {
          throw new Error('Order could not be loaded.');
        }

        setOrder({
          orderId,
          buyer: blockchainOrder.buyer,
          seller: blockchainOrder.seller,
          amount: blockchainOrder.amount,
          status: Number(blockchainOrder.status),
        });
      } catch (err: any) {
        console.error(err);

        setError(
          err?.message || 'Failed to load blockchain order.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [params]);

  if (loading) {
    return (
      <main className="container py-12 max-w-5xl">
        <div className="card p-10 text-center">
          <p className="muted">
            Loading blockchain order...
          </p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container py-12 max-w-5xl">
        <div className="card p-10 text-center">
          <p className="text-red-400">
            {error || 'Order not found.'}
          </p>

          <Link
            href="/marketplace"
            className="text-cyan-300 mt-4 inline-block"
          >
            Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  const statusNames = [
    'PAID',
    'SHIPPED',
    'DELIVERED',
    'COMPLETED',
    'DISPUTED',
    'REFUNDED',
  ];

  const status =
    statusNames[order.status] || 'UNKNOWN';

  return (
    <main className="container py-12 max-w-5xl">

      {/* Success */}
      <div className="text-center">
        <CheckCircle2
          size={58}
          className="mx-auto text-green-400"
        />

        <h1 className="text-4xl font-black mt-4">
          Order Created Successfully
        </h1>

        <p className="muted mt-2">
          Your payment has been locked in the Escrow smart
          contract.
        </p>
      </div>

      {/* Order information */}
      <div className="grid lg:grid-cols-2 gap-6 mt-10">

        <div className="card p-6 space-y-4">
          <h2 className="font-bold text-lg">
            Blockchain Order Information
          </h2>

          <div>
            <span className="muted">
              Order ID:
            </span>

            <div className="font-bold text-xl">
              #{order.orderId}
            </div>
          </div>

          <div>
            <span className="muted">
              Amount:
            </span>

            <div className="font-semibold">
              {formatEther(order.amount)} ETH
            </div>
          </div>

          <div>
            <span className="muted">
              Buyer wallet:
            </span>

            <div className="font-mono text-sm break-all mt-1">
              {order.buyer}
            </div>
          </div>

          <div>
            <span className="muted">
              Seller wallet:
            </span>

            <div className="font-mono text-sm break-all mt-1">
              {order.seller}
            </div>
          </div>

          <div>
            <span className="muted">
              Escrow status:
            </span>

            <div className="font-semibold text-cyan-300">
              {status}
            </div>
          </div>
        </div>

        {/* Escrow status */}
        <div className="card p-6">
          <h2 className="font-bold text-lg">
            Escrow Status
          </h2>

          <div className="mt-5 space-y-4">

            <div
              className={`p-4 rounded-xl border ${
                order.status === 0
                  ? 'border-green-500/30 bg-green-500/5'
                  : 'border-white/10'
              }`}
            >
              <div className="font-bold">
                Payment Locked
              </div>

              <div className="muted text-sm mt-1">
                Funds are currently held by the escrow
                smart contract.
              </div>
            </div>

            <div className="p-4 rounded-xl border border-white/10">
              <div className="font-bold">
                Current Status
              </div>

              <div className="text-cyan-300 mt-1">
                {status}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Next step */}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">

        <div className="card p-6">
          <h2 className="font-bold mb-4">
            Order Timeline
          </h2>

          <div className="space-y-4">

            <div className="flex gap-3">
              <CheckCircle2
                size={20}
                className="text-green-400"
              />

              <div>
                <div className="font-semibold">
                  Payment Locked
                </div>

                <div className="muted text-sm">
                  Payment has been deposited into escrow.
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-5 h-5 rounded-full border border-slate-500" />

              <div>
                <div className="font-semibold">
                  Seller Ships
                </div>

                <div className="muted text-sm">
                  Seller can ship the order next.
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-5 h-5 rounded-full border border-slate-500" />

              <div>
                <div className="font-semibold">
                  Delivery Confirmation
                </div>

                <div className="muted text-sm">
                  Buyer confirms receipt after delivery.
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold">
            What happens next?
          </h2>

          <p className="muted mt-3 text-sm">
            The seller can now ship the order. After receiving
            the product, the buyer can confirm delivery and
            release the escrow payment.
          </p>

          <Link
            href={`/orders/${order.orderId}`}
            className="btn btn-primary mt-6"
          >
            View Order
          </Link>
        </div>

      </div>
    </main>
  );
}