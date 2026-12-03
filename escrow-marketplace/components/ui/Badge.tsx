export function Badge({
  children,
  tone = 'slate',
}: {
  children: React.ReactNode;
  tone?: 'green' | 'amber' | 'red' | 'violet' | 'slate';
}) {
  const c = {
    green: 'bg-green-500/15 text-green-300',
    amber: 'bg-amber-500/15 text-amber-300',
    red: 'bg-red-500/15 text-red-300',
    violet: 'bg-violet-500/15 text-violet-300',
    slate: 'bg-slate-500/15 text-slate-300',
  }[tone];

  return <span className={`badge ${c}`}>{children}</span>;
}