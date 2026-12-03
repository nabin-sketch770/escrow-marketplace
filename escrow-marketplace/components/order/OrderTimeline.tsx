const items = [
  'Order Created',
  'Payment Deposited',
  'Seller Processing',
  'Shipped',
  'Delivered',
  'Payment Released',
];

export function OrderTimeline({ active = 2 }: { active?: number }) {
  return (
    <div className="space-y-3">
      {items.map((x, i) => (
        <div key={x} className="flex items-center gap-3">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              i <= active ? 'bg-violet-600' : 'bg-slate-800 text-slate-500'
            }`}
          >
            {i + 1}
          </div>
          <div className={i <= active ? 'text-white' : 'muted'}>
            {x}
          </div>
        </div>
      ))}
    </div>
  );
}