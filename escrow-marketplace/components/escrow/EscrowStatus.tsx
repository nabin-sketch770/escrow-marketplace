import {
  CheckCircle2,
  Clock3,
  ShieldAlert,
  Truck,
  WalletCards,
} from 'lucide-react';

import { EscrowStatus as Status } from '@/types/ecommerce';
import { Badge } from '@/components/ui/Badge';

const steps: [Status, string][] = [
  ['PAID', 'Payment Locked'],
  ['SHIPPED', 'Seller Shipped'],
  ['DELIVERED', 'Delivered'],
  ['COMPLETED', 'Payment Released'],
];

export function EscrowStatus({ status }: { status: Status }) {
  const idx = steps.findIndex(([key]) => key === status);

  const dispute =
    status === 'DISPUTED' || status === 'REFUNDED';

  return (
    <div className="card p-5">
      {/* Header Section */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <div className="font-bold text-lg">
            {dispute ? 'Escrow Dispute' : 'Escrow Protection'}
          </div>

          <div className="muted text-sm">
            {dispute
              ? 'The order is under dispute review.'
              : 'Funds are protected until the delivery workflow is completed.'}
          </div>
        </div>

        <Badge
          tone={
            dispute
              ? 'red'
              : status === 'COMPLETED'
                ? 'green'
                : 'violet'
          }
        >
          {status}
        </Badge>
      </div>

      {/* Progress Steps */}
      <div className="space-y-3">
        {steps.map(([key, label], i) => (
          <div key={key} className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                i <= idx ? 'bg-violet-600' : 'bg-slate-800'
              }`}
            >
              {i === 0 ? (
                <WalletCards size={15} />
              ) : i === 1 ? (
                <Clock3 size={15} />
              ) : i === 2 ? (
                <Truck size={15} />
              ) : (
                <CheckCircle2 size={15} />
              )}
            </div>

            <div className={i <= idx ? 'text-white' : 'muted'}>
              {label}
            </div>

            {i < steps.length - 1 && (
              <div
                className={`hidden sm:block h-px flex-1 ${
                  i < idx ? 'bg-violet-500' : 'bg-slate-700'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Dispute Alert */}
      {dispute && (
        <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-200">
          <ShieldAlert size={15} className="inline mr-2" />
          A dispute is active. Payment remains protected while it is reviewed.
        </div>
      )}
    </div>
  );
}