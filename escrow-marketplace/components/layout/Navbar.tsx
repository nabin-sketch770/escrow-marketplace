'use client';

import Link from 'next/link';
import { Menu, Search, ShoppingCart, X } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { WalletButton } from '@/components/wallet/WalletButton';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      `/marketplace${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0F172A]/95 backdrop-blur">
      <div className="container h-16 flex items-center gap-5">
        {/* Logo Section */}
        <Link href="/" className="font-black text-xl whitespace-nowrap">
          <span className="text-violet-400">Escrow</span>Market
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex gap-5 text-sm text-slate-300">
          <Link href="/marketplace">Marketplace</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/orders">My Orders</Link>
          <Link href="/seller">Sell</Link>
        </nav>

        {/* Desktop Search Bar */}
        <form onSubmit={submit} className="hidden md:flex flex-1 max-w-md ml-auto relative">
          <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input pl-10"
            placeholder="Search products..."
          />
        </form>

        {/* Cart & Wallet Buttons */}
        <Link href="/cart" className="p-2 text-slate-300">
          <ShoppingCart size={20} />
        </Link>
        <WalletButton />

        {/* Mobile Menu Toggle Button */}
        <button className="lg:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Navigation Dropdown Menu */}
      {open && (
        <div className="lg:hidden border-t border-slate-800 p-4 space-y-3 bg-[#0F172A]">
          <form onSubmit={submit} className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input pl-10"
              placeholder="Search products..."
            />
          </form>
          <Link className="block py-1 text-slate-300" href="/marketplace">
            Marketplace
          </Link>
          <Link className="block py-1 text-slate-300" href="/categories">
            Categories
          </Link>
          <Link className="block py-1 text-slate-300" href="/orders">
            My Orders
          </Link>
          <Link className="block py-1 text-slate-300" href="/seller">
            Sell
          </Link>
        </div>
      )}
    </header>
  );
}