import { money } from '@/lib/utils';

interface PaymentSummaryProps {
  subtotal?: number;
  shipping?: number;
  fee?: number;
}

export function PaymentSummary({
  subtotal = 129,
  shipping = 8,
  fee = 3,
}: PaymentSummaryProps) {
  return (
    <div className="card p-5 space-y-3">
      {/* Title */}
      <h3 className="font-bold text-lg">Order Summary</h3>

      {/* Subtotal */}
      <div className="flex justify-between muted">
        <span>Products</span>
        <span>{money(subtotal)}</span>
      </div>

      {/* Shipping */}
      <div className="flex justify-between muted">
        <span>Shipping</span>
        <span>{money(shipping)}</span>
      </div>

      {/* Platform Fee */}
      <div className="flex justify-between muted">
        <span>Platform fee</span>
        <span>{money(fee)}</span>
      </div>

      {/* Total */}
      <div className="border-t border-slate-700 pt-3 flex justify-between font-black">
        <span>Total</span>
        <span>{money(subtotal + shipping + fee)}</span>
      </div>

      {/* Crypto Notice */}
      <div className="text-xs text-cyan-300">
        Crypto equivalent shown at checkout; final conversion is handled later by blockchain integration.
      </div>
    </div>
  );
}