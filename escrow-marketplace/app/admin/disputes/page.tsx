'use client';

import { useEffect, useState } from 'react';
import { formatEther } from 'ethers';
import {
  CheckCircle2,
  ShieldAlert,
  User,
  Store,
} from 'lucide-react';

import {
  getAllDisputedOrders,
  getArbiter,
  resolveDisputeForBuyer,
  resolveDisputeForSeller,
} from '@/lib/Escrow';

type DisputedOrder = {
  orderId: number;
  buyer: string;
  seller: string;
  amount: bigint;

  openedBy: string;
  reason: string;

  buyerEvidence: string;
  sellerEvidence: string;

  decision: number;
  resolved: boolean;
};

export default function AdminDisputesPage() {
  const [orders, setOrders] = useState<DisputedOrder[]>([]);
  const [arbiter, setArbiter] = useState('');
  const [account, setAccount] = useState('');

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] =
    useState<number | null>(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDisputes = async () => {
    try {
      setLoading(true);
      setError('');

      const [disputedOrders, arbiterAddress] =
        await Promise.all([
          getAllDisputedOrders(),
          getArbiter(),
        ]);

      setOrders(disputedOrders);
      setArbiter(arbiterAddress || '');

      if (typeof window !== 'undefined' && window.ethereum) {
        const accounts =
          await window.ethereum.request({
            method: 'eth_accounts',
          });

        if (Array.isArray(accounts) && accounts[0]) {
          setAccount(accounts[0]);
        }
      }
    } catch (err: any) {
      console.error(err);

      setError(
        err?.reason ||
          err?.shortMessage ||
          err?.message ||
          'Failed to load disputes.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDisputes();
  }, []);

  const isArbiter =
    !!account &&
    !!arbiter &&
    account.toLowerCase() === arbiter.toLowerCase();

  const handleResolveForBuyer = async (
    orderId: number
  ) => {
    const confirmed = window.confirm(
      `Resolve Order #${orderId} in favor of the buyer?\n\nThe buyer will receive the escrowed ETH.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setProcessingId(orderId);
      setError('');
      setSuccess('');

      await resolveDisputeForBuyer(orderId);

      setSuccess(
        `Order #${orderId} resolved in favor of the buyer.`
      );

      await loadDisputes();
    } catch (err: any) {
      console.error(err);

      setError(
        err?.reason ||
          err?.shortMessage ||
          err?.message ||
          'Failed to resolve dispute.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleResolveForSeller = async (
    orderId: number
  ) => {
    const confirmed = window.confirm(
      `Resolve Order #${orderId} in favor of the seller?\n\nThe seller will receive the escrowed ETH.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setProcessingId(orderId);
      setError('');
      setSuccess('');

      await resolveDisputeForSeller(orderId);

      setSuccess(
        `Order #${orderId} resolved in favor of the seller.`
      );

      await loadDisputes();
    } catch (err: any) {
      console.error(err);

      setError(
        err?.reason ||
          err?.shortMessage ||
          err?.message ||
          'Failed to resolve dispute.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <main className="container py-20">
        <div className="card p-10 text-center">
          Loading disputes from blockchain...
        </div>
      </main>
    );
  }

  return (
    <main className="container py-10">

      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-violet-300 text-sm font-bold">
            ADMIN
          </p>

          <h1 className="text-4xl font-black">
            Dispute Resolution
          </h1>

          <p className="muted mt-2">
            Review disputed orders and make the final decision.
          </p>
        </div>

        <ShieldAlert size={38} />
      </div>

      {!isArbiter && (
        <div className="card p-5 mb-6 border border-red-500/30">
          <div className="flex items-start gap-3">
            <ShieldAlert
              size={22}
              className="text-red-400 mt-1"
            />

            <div>
              <h2 className="font-bold text-red-400">
                Arbiter access required
              </h2>

              <p className="text-sm mt-1">
                The connected wallet is not the arbiter of
                this escrow contract.
              </p>

              {arbiter && (
                <p className="text-xs muted mt-2 break-all">
                  Contract Arbiter:
                  <br />
                  {arbiter}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="card p-4 mb-5 text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="card p-4 mb-5 text-green-400">
          {success}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="card p-10 text-center">
          <ShieldAlert
            size={40}
            className="mx-auto mb-4 opacity-60"
          />

          <h2 className="font-bold text-xl">
            No disputed orders
          </h2>

          <p className="muted mt-2">
            There are currently no orders waiting for
            dispute resolution.
          </p>
        </div>
      ) : (
        <div className="space-y-6">

          {orders.map((order) => (
            <div
              key={order.orderId}
              className="card p-6"
            >

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

                <div>
                  <p className="text-sm muted">
                    DISPUTED ORDER
                  </p>

                  <h2 className="text-2xl font-black">
                    Order #{order.orderId}
                  </h2>
                </div>

                <div className="text-right">
                  <p className="text-sm muted">
                    Escrow Amount
                  </p>

                  <p className="text-xl font-bold">
                    {formatEther(order.amount)} ETH
                  </p>
                </div>

              </div>


              <div className="grid md:grid-cols-2 gap-5">

                <div className="card p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <User size={18} />
                    <span className="font-bold">
                      Buyer
                    </span>
                  </div>

                  <p className="font-mono text-xs break-all">
                    {order.buyer}
                  </p>
                </div>


                <div className="card p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Store size={18} />
                    <span className="font-bold">
                      Seller
                    </span>
                  </div>

                  <p className="font-mono text-xs break-all">
                    {order.seller}
                  </p>
                </div>

              </div>


              <div className="mt-5">

                <h3 className="font-bold mb-2">
                  Dispute Reason
                </h3>

                <div className="card p-4">
                  {order.reason || 'No reason provided.'}
                </div>

              </div>


              <div className="grid md:grid-cols-2 gap-5 mt-5">

                <div>
                  <h3 className="font-bold mb-2">
                    Buyer Evidence
                  </h3>

                  <div className="card p-4 min-h-24 text-sm">
                    {order.buyerEvidence ||
                      'No buyer evidence submitted.'}
                  </div>
                </div>


                <div>
                  <h3 className="font-bold mb-2">
                    Seller Evidence
                  </h3>

                  <div className="card p-4 min-h-24 text-sm">
                    {order.sellerEvidence ||
                      'No seller evidence submitted.'}
                  </div>
                </div>

              </div>


              <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-white/10">

                <button
                  className="btn btn-primary"
                  disabled={
                    !isArbiter ||
                    processingId === order.orderId
                  }
                  onClick={() =>
                    handleResolveForBuyer(
                      order.orderId
                    )
                  }
                >
                  <CheckCircle2 size={16} />

                  {processingId === order.orderId
                    ? 'Processing...'
                    : 'Buyer Wins — Refund Buyer'}
                </button>


                <button
                  className="btn btn-secondary"
                  disabled={
                    !isArbiter ||
                    processingId === order.orderId
                  }
                  onClick={() =>
                    handleResolveForSeller(
                      order.orderId
                    )
                  }
                >
                  <CheckCircle2 size={16} />

                  {processingId === order.orderId
                    ? 'Processing...'
                    : 'Seller Wins — Release Payment'}
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

    </main>
  );
}
