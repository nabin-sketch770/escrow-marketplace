import { CheckCircle2, LoaderCircle, TriangleAlert, Wallet } from 'lucide-react';
import { Transaction } from '@/types/ecommerce';

export function TransactionStatus({ tx }: { tx: Transaction }) {
  const icon =
    tx.state === 'SUCCESS' ? (
      <CheckCircle2 />
    ) : tx.state === 'FAILED' ? (
      <TriangleAlert />
    ) : tx.state === 'WALLET_REQUIRED' ? (
      <Wallet />
    ) : (
      <LoaderCircle className="animate-spin" />
    );

  return (
    <div className="card p-4 flex gap-3 items-center">
      {icon}
      <div>
        <div className="font-semibold">{tx.state.replace('_', ' ')}</div>
        <div className="muted text-sm">{tx.message}</div>
      </div>
    </div>
  );
}