'use client';

import Link from 'next/link';
import {
  CheckCircle2,
  LockKeyhole,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrowserProvider, formatEther } from 'ethers';

import { PaymentSummary } from '@/components/checkout/PaymentSummary';
import { TransactionStatus } from '@/components/transaction';
import { CartItem, Transaction } from '@/types/ecommerce';

import { getCart, saveCart } from '@/lib/store';

import {
  createEscrowOrder,
  getNextOrderId,
} from '@/lib/Escrow';

import { useRouter } from 'next/navigation';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function Checkout() {
  const router = useRouter();

  const [wallet, setWallet] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [walletBalance, setWalletBalance] = useState('');

  const [pending, setPending] = useState(false);

  const [items, setItems] = useState<CartItem[]>([]);

  const [error, setError] = useState('');

  // Transaction status
  const [transaction, setTransaction] =
    useState<Transaction>({
      state: 'WALLET_REQUIRED',
      message: 'Connect your MetaMask wallet to continue.',
    });

  // ==========================================
  // LOAD CART
  // ==========================================

  useEffect(() => {
    setItems(getCart());
  }, []);

  // ==========================================
  // CALCULATE PRODUCT TOTAL
  // ==========================================

  const subtotal = items.reduce((total, item) => {
    const price = Number(item.product.price);

    if (!Number.isFinite(price)) {
      return total;
    }

    return total + price * item.quantity;
  }, 0);

  // Simple checkout values
  const shipping = items.length > 0 ? 8 : 0;
  const fee = items.length > 0 ? 3 : 0;

  // ==========================================
  // CONNECT METAMASK
  // SEPOLIA
  // ==========================================

  const connectWallet = async () => {
    try {
      setError('');

      if (!window.ethereum) {
        throw new Error(
          'MetaMask is not installed.'
        );
      }

      setTransaction({
        state: 'PENDING',
        message: 'Connecting to MetaMask...',
      });

      const provider = new BrowserProvider(
        window.ethereum
      );

      // Ask MetaMask for connection
      await provider.send(
        'eth_requestAccounts',
        []
      );

      const network =
        await provider.getNetwork();

      // ==========================================
      // SEPOLIA
      // Chain ID = 11155111
      // Hex = 0xaa36a7
      // ==========================================

      if (
        network.chainId.toString() !==
        '11155111'
      ) {
        try {
          await window.ethereum.request({
            method:
              'wallet_switchEthereumChain',
            params: [
              {
                chainId: '0xaa36a7',
              },
            ],
          });
        } catch (switchError: any) {
          // Sepolia not added to MetaMask
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method:
                'wallet_addEthereumChain',
              params: [
                {
                  chainId: '0xaa36a7',
                  chainName: 'Sepolia',
                  nativeCurrency: {
                    name: 'Sepolia Ether',
                    symbol: 'ETH',
                    decimals: 18,
                  },
                  rpcUrls: [
                    'https://rpc.sepolia.org',
                  ],
                  blockExplorerUrls: [
                    'https://sepolia.etherscan.io',
                  ],
                },
              ],
            });
          } else {
            throw switchError;
          }
        }
      }

      // IMPORTANT:
      // Create a NEW provider after network switch
      const updatedProvider =
        new BrowserProvider(
          window.ethereum
        );

      const accounts =
        await updatedProvider.send(
          'eth_accounts',
          []
        );

      if (!accounts.length) {
        throw new Error(
          'No MetaMask account connected.'
        );
      }

      // Check current network again
      const currentNetwork =
        await updatedProvider.getNetwork();

      if (
        currentNetwork.chainId.toString() !==
        '11155111'
      ) {
        throw new Error(
          'Please switch MetaMask to Sepolia.'
        );
      }

      const balance =
        await updatedProvider.getBalance(
          accounts[0]
        );

      setWalletAddress(accounts[0]);

      setWalletBalance(
        formatEther(balance)
      );

      setWallet(true);

      setTransaction({
        state: 'SUCCESS',
        message:
          'MetaMask connected successfully on Sepolia.',
      });
    } catch (err: any) {
      console.error(err);

      setWallet(false);

      const message =
        err?.shortMessage ||
        err?.message ||
        'Failed to connect wallet.';

      setError(message);

      setTransaction({
        state: 'FAILED',
        message,
      });
    }
  };

  // ==========================================
  // PLACE ESCROW ORDER
  // ==========================================

  const place = async () => {
    try {
      setError('');

      // ----------------------------------------
      // Wallet check
      // ----------------------------------------

      if (!wallet) {
        throw new Error(
          'Please connect your MetaMask wallet first.'
        );
      }

      // ----------------------------------------
      // Cart check
      // ----------------------------------------

      if (!items.length) {
        throw new Error(
          'Your cart is empty.'
        );
      }

      // ----------------------------------------
      // MetaMask check
      // ----------------------------------------

      if (!window.ethereum) {
        throw new Error(
          'MetaMask is not installed.'
        );
      }

      // ----------------------------------------
      // Check network
      // ----------------------------------------

      const provider =
        new BrowserProvider(
          window.ethereum
        );

      const network =
        await provider.getNetwork();

      if (
        network.chainId.toString() !==
        '11155111'
      ) {
        throw new Error(
          'Please switch MetaMask to the Sepolia network before placing the order.'
        );
      }

      // ----------------------------------------
      // Seller addresses
      // ----------------------------------------

      const sellers = items.map(
        (item) =>
          item.product.seller.address
      );

      if (
        sellers.some(
          (address) => !address
        )
      ) {
        throw new Error(
          'Seller wallet address is missing from the product data.'
        );
      }

      // ----------------------------------------
      // Check same seller
      // ----------------------------------------

      const uniqueSellers = [
        ...new Set(
          sellers.map((address) =>
            address
              .trim()
              .toLowerCase()
          )
        ),
      ];

      if (
        uniqueSellers.length !== 1
      ) {
        throw new Error(
          'All products in one checkout must belong to the same seller.'
        );
      }

      const sellerAddress =
        uniqueSellers[0] as string;

      // ----------------------------------------
      // Calculate ETH amount
      // ----------------------------------------

      const cryptoAmount =
        items.reduce(
          (total, item) => {
            const price = Number(
              item.product.cryptoPrice
            );

            if (
              !Number.isFinite(price) ||
              price <= 0
            ) {
              throw new Error(
                `Invalid crypto price for "${item.product.name}".`
              );
            }

            return (
              total +
              price * item.quantity
            );
          },
          0
        );

      if (
        cryptoAmount <= 0
      ) {
        throw new Error(
          'Invalid ETH payment amount.'
        );
      }

      // ----------------------------------------
      // Start transaction
      // ----------------------------------------

      setPending(true);

      setTransaction({
        state: 'PENDING',
        message:
          'Preparing your escrow transaction...',
      });

      // ----------------------------------------
      // Get next blockchain order ID
      // ----------------------------------------

      const nextOrderId =
        await getNextOrderId();

      if (
        nextOrderId === null
      ) {
        throw new Error(
          'Could not read the next blockchain order ID.'
        );
      }

      const blockchainOrderId =
        Number(nextOrderId);

      // ----------------------------------------
      // Create escrow order
      // ----------------------------------------

      setTransaction({
        state: 'PENDING',
        message:
          'Waiting for MetaMask transaction confirmation...',
      });

      await createEscrowOrder(
        sellerAddress,
        cryptoAmount.toString()
      );

      // ----------------------------------------
      // Transaction successful
      // ----------------------------------------

      setTransaction({
        state: 'SUCCESS',
        message:
          'Escrow order created successfully.',
      });

      // ----------------------------------------
      // Clear cart
      // ----------------------------------------

      saveCart([]);

      // ----------------------------------------
      // Go to order confirmation
      // ----------------------------------------

      router.push(
        `/order-confirmation?id=${blockchainOrderId}`
      );
    } catch (err: any) {
      console.error(err);

      const message =
        err?.shortMessage ||
        err?.reason ||
        err?.message ||
        'Transaction failed.';

      setError(message);

      setTransaction({
        state: 'FAILED',
        message,
      });

      setPending(false);
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* ================================== */}
        {/* HEADER */}
        {/* ================================== */}

        <div className="mb-8">
          <Link
            href="/cart"
            className="text-sm text-slate-400 hover:text-white"
          >
            ← Back to Cart
          </Link>

          <h1 className="mt-4 text-3xl font-bold">
            Checkout
          </h1>

          <p className="mt-2 text-slate-400">
            Complete your payment through
            the blockchain escrow system.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">

          {/* ================================== */}
          {/* LEFT */}
          {/* ================================== */}

          <div className="space-y-6 lg:col-span-2">

            {/* ================================= */}
            {/* CUSTOMER INFORMATION */}
            {/* ================================= */}

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-5 text-xl font-semibold">
                Customer Information
              </h2>

              <div className="grid gap-4 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Full Name
                  </label>

                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Email
                  </label>

                  <input
                    type="email"
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-purple-500"
                  />
                </div>

                <div className="md:col-span-2">

                  <label className="mb-2 block text-sm text-slate-400">
                    Delivery Address
                  </label>

                  <textarea
                    rows={3}
                    placeholder="Your delivery address"
                    className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-purple-500"
                  />

                </div>

              </div>

            </section>

            {/* ================================= */}
            {/* WALLET */}
            {/* ================================= */}

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-xl bg-purple-500/10 p-3">
                  <Wallet className="h-6 w-6 text-purple-400" />
                </div>

                <div>
                  <h2 className="text-xl font-semibold">
                    Blockchain Payment
                  </h2>

                  <p className="text-sm text-slate-400">
                    Payment will be secured by
                    the escrow smart contract.
                  </p>
                </div>

              </div>

              {!wallet ? (

                <button
                  onClick={connectWallet}
                  disabled={pending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-semibold transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Wallet className="h-5 w-5" />

                  Connect MetaMask
                </button>

              ) : (

                <div className="space-y-4">

                  {/* Connected */}
                  <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4">

                    <div className="flex items-center gap-3">

                      <CheckCircle2 className="h-5 w-5 text-green-400" />

                      <div>

                        <p className="font-medium text-green-400">
                          Wallet Connected
                        </p>

                        <p className="mt-1 break-all text-sm text-slate-300">
                          {walletAddress}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* Wallet Info */}
                  <div className="grid gap-4 sm:grid-cols-2">

                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">

                      <p className="text-sm text-slate-400">
                        Network
                      </p>

                      <p className="mt-1 font-semibold text-white">
                        Sepolia
                      </p>

                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">

                      <p className="text-sm text-slate-400">
                        Wallet Balance
                      </p>

                      <p className="mt-1 font-semibold text-white">
                        {Number(
                          walletBalance
                        ).toFixed(4)}{' '}
                        ETH
                      </p>

                    </div>

                  </div>

                </div>

              )}

            </section>

            {/* ================================= */}
            {/* ESCROW INFORMATION */}
            {/* ================================= */}

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div className="flex gap-4">

                <div className="rounded-xl bg-cyan-500/10 p-3">
                  <LockKeyhole className="h-6 w-6 text-cyan-400" />
                </div>

                <div>

                  <h2 className="text-xl font-semibold">
                    Escrow Protection
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Your ETH payment is locked
                    inside the escrow smart contract.
                    The seller receives the funds
                    according to the escrow rules.
                  </p>

                </div>

              </div>

            </section>

            {/* ================================= */}
            {/* ERROR */}
            {/* ================================= */}

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* ================================= */}
            {/* TRANSACTION STATUS */}
            {/* ================================= */}

            <TransactionStatus
              tx={transaction}
            />

            {/* ================================= */}
            {/* PLACE ORDER */}
            {/* ================================= */}

            <button
              onClick={place}
              disabled={
                pending ||
                !wallet ||
                !items.length
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-4 font-semibold transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {pending ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />

                  Processing Transaction...
                </>
              ) : (
                <>
                  <LockKeyhole className="h-5 w-5" />

                  Place Escrow Order
                </>
              )}

            </button>

          </div>

          {/* ================================== */}
          {/* RIGHT - PAYMENT SUMMARY */}
          {/* ================================== */}

          <div>

            <PaymentSummary
              subtotal={subtotal}
              shipping={shipping}
              fee={fee}
            />

          </div>

        </div>

      </div>
    </main>
  );
}