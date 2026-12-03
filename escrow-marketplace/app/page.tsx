import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  Truck,
  WalletCards,
} from 'lucide-react';
import { ProductGrid } from '@/components/product/ProductGrid';
import EscrowBalance from "components/escrows/EscrowBalance";
import CreateOrder from "components/escrows/CreateIOrder";

export default function Home() {
  return (
    <main>
      {/* Hero Section */}
      <section className="container py-16 lg:py-24 grid lg:grid-cols-[1.2fr_.8fr] gap-12 items-center">
        <div>
          <div className="badge bg-violet-500/15 text-violet-300 mb-5">
            Blockchain-ready marketplace
          </div>
          <h1 className="text-5xl lg:text-6xl font-black leading-tight">
            Buy with Confidence.<br />
            <span className="text-violet-400">Pay with Blockchain.</span>
          </h1>
          <p className="muted text-lg mt-5 max-w-2xl">
            Secure marketplace payments powered by decentralized escrow. Your payment stays protected until the order is successfully completed.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="/marketplace" className="btn btn-primary">
              Explore Marketplace <ArrowRight size={17} />
            </Link>
            <a href="#escrow" className="btn btn-secondary">
              How Escrow Works
            </a>
          </div>
          <div className="flex flex-wrap gap-5 mt-7 text-sm muted">
            <span>
              <CheckCircle2 className="inline text-green-400" size={16} /> Protected payments
            </span>
            <span>
              <ShieldCheck className="inline text-cyan-400" size={16} /> Seller transparency
            </span>
          </div>
        </div>

        <div className="card p-6">
          <div className="text-sm muted mb-4">Live order protection preview</div>
          <div className="p-4 rounded-xl bg-[#0b1424] border border-slate-700">
            <div className="flex justify-between">
              <span className="font-bold">ORD-7F29A1</span>
              <span className="badge bg-green-500/15 text-green-300">Funds Locked</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-6 text-center text-xs">
              <div>
                <WalletCards className="mx-auto mb-2 text-violet-300" />
                <span>Buyer pays</span>
              </div>
              <div>
                <LockKeyhole className="mx-auto mb-2 text-cyan-300" />
                <span>Escrow holds</span>
              </div>
              <div>
                <Truck className="mx-auto mb-2 text-green-300" />
                <span>Seller ships</span>
              </div>
            </div>
            <div className="h-1 bg-slate-800 rounded mt-6">
              <div className="h-1 bg-violet-500 rounded w-2/5" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="container py-10">
        <div className="flex justify-between items-end mb-5">
          <div>
            <p className="text-violet-300 text-sm font-bold">CURATED PICKS</p>
            <h2 className="text-3xl font-black">Featured products</h2>
          </div>
          <Link href="/marketplace" className="text-cyan-300">
            View all →
          </Link>
        </div>
        <ProductGrid />
      </section>

      {/* Escrow Flow Section */}
      <section id="escrow" className="container py-20">
        <div className="max-w-2xl">
          <p className="text-cyan-300 text-sm font-bold">ESCROW FLOW</p>
          <h2 className="text-3xl font-black mt-2">A payment flow built around trust</h2>
          <p className="muted mt-3">
            The interface keeps every stage visible so buyers and sellers know what happens next.
          </p>
        </div>
        <div className="grid md:grid-cols-4 gap-4 mt-8">
          {[
            ['01', 'Buyer pays', 'Funds are represented as locked in escrow.'],
            ['02', 'Seller ships', 'Seller sees the protected order and ships.'],
            ['03', 'Buyer confirms', 'Buyer confirms delivery after receiving the item.'],
            ['04', 'Payment released', 'Escrow can release the protected payment.'],
          ].map(([n, t, d]) => (
            <div className="card p-5" key={n}>
              <div className="text-violet-300 font-black">{n}</div>
              <h3 className="font-bold mt-3">{t}</h3>
              <p className="muted text-sm mt-2">{d}</p>
            </div>
          ))}
        </div>
      </section>

     <section className="container py-10 space-y-6">
      <EscrowBalance />
      <CreateOrder />
    </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-10">
        <div className="container py-8 flex flex-col md:flex-row justify-between gap-3 text-sm muted">
          <span>© 2026 EscrowMarket</span>
          <span>Frontend only · Blockchain integration intentionally separated</span>
        </div>
      </footer>
    </main>
  );
}