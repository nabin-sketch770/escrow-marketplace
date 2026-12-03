'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { saveProduct } from '@/lib/store';
import { Product } from '@/types/ecommerce';
import { useRouter } from 'next/navigation';
import { getProvider } from '@/lib/ethereum';

export default function AddProduct() {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Electronics',
    price: '',
    stock: '',
    image: '',
    specs: '',
    shipping: '',
    returns: '',
  });

  const set = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const publish = async () => {
    if (!form.name || !form.price || !form.stock) return;

    try {
      const provider = getProvider();

      if (!provider) {
        alert('Please install MetaMask.');
        return;
      }

      const accounts = await provider.send('eth_requestAccounts', []);

      if (!accounts || accounts.length === 0) {
        alert('Please connect your MetaMask wallet.');
        return;
      }

      const sellerAddress = accounts[0];

      const product: Product = {
        id: `custom-${Date.now()}`,
        name: form.name,
        description: form.description,
        category: form.category,
        price: Number(form.price),
        cryptoPrice: `≈ ${(Number(form.price) / 3150).toFixed(3)} ETH`,
        image:
          form.image ||
          'https://images.unsplash.com/photo-1496171367470-9ed9a91ea931?auto=format&fit=crop&w=900&q=80',

        seller: {
          id: sellerAddress,
          name: 'NovaTech Store',
          address: sellerAddress,
          rating: 4.9,
          completedOrders: 1284,
          verified: true,
        },

        rating: 5,
        reviews: 0,
        stock: Number(form.stock),

        specs: form.specs
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
      };

      saveProduct(product);
      setSaved(true);

      setTimeout(() => {
        router.push('/marketplace');
      }, 500);
    } catch (error) {
      console.error('Failed to publish product:', error);
      alert('Failed to connect MetaMask or publish product.');
    }
  };

  return (
    <main className="container py-10 max-w-4xl">
      <p className="text-violet-300 text-sm font-bold">SELLER</p>

      <h1 className="text-4xl font-black">Add Product</h1>

      <p className="muted mt-2">
        Publish a product to the marketplace using your connected wallet.
      </p>

      <div className="card p-6 mt-7 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className="input"
            placeholder="Product Name"
          />

          <input
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            type="number"
            className="input"
            placeholder="Price"
          />

          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="input"
          >
            <option>Electronics</option>
            <option>Computers</option>
            <option>Accessories</option>
            <option>Software</option>
            <option>Gaming</option>
            <option>Digital Products</option>
            <option>Services</option>
          </select>

          <input
            value={form.stock}
            onChange={(e) => set('stock', e.target.value)}
            type="number"
            className="input"
            placeholder="Stock"
          />
        </div>

        <textarea
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          className="input min-h-32"
          placeholder="Description"
        />

        <input
          value={form.image}
          onChange={(e) => set('image', e.target.value)}
          className="input"
          placeholder="Product image URL"
        />

        <input
          value={form.specs}
          onChange={(e) => set('specs', e.target.value)}
          className="input"
          placeholder="Specifications (comma separated)"
        />

        <textarea
          value={form.shipping}
          onChange={(e) => set('shipping', e.target.value)}
          className="input"
          placeholder="Shipping Information"
        />

        <textarea
          value={form.returns}
          onChange={(e) => set('returns', e.target.value)}
          className="input"
          placeholder="Return Policy"
        />

        <div className="flex flex-wrap gap-3">
          <button
            className="btn btn-secondary"
            onClick={() => setSaved(true)}
          >
            Save Draft
          </button>

          <button
            disabled={!form.name || !form.price || !form.stock}
            className="btn btn-primary disabled:opacity-40"
            onClick={publish}
          >
            Publish Product
          </button>
        </div>

        {saved && (
          <div className="text-green-300 text-sm">
            <CheckCircle2 size={16} className="inline mr-2" />
            Product saved. Redirecting to marketplace...
          </div>
        )}
      </div>
    </main>
  );
}