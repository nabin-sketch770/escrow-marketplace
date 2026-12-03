'use client';

import {
  ChevronDown,
  Copy,
  LogOut,
  Wallet,
} from 'lucide-react';

import { useEffect, useState } from 'react';

import {
  BrowserProvider,
  formatEther,
} from 'ethers';

import { shortAddress } from '@/lib/utils';

export function WalletButton() {
  const [connected, setConnected] = useState(false);
  const [open, setOpen] = useState(false);

  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState('');
  const [network, setNetwork] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ==========================================
  // LOAD WALLET
  // ==========================================

  const loadWallet = async (
    userAddress: string
  ) => {
    if (!window.ethereum) {
      throw new Error(
        'MetaMask is not installed.'
      );
    }

    const provider =
      new BrowserProvider(
        window.ethereum
      );

    const walletBalance =
      await provider.getBalance(
        userAddress
      );

    const networkInfo =
      await provider.getNetwork();

    // ==========================================
    // ONLY ALLOW SEPOLIA
    // Chain ID = 11155111
    // ==========================================

    if (
      networkInfo.chainId.toString() !==
      '11155111'
    ) {
      setConnected(false);

      throw new Error(
        'Please connect MetaMask to the Sepolia network.'
      );
    }

    setAddress(userAddress);

    setBalance(
      formatEther(walletBalance)
    );

    setNetwork('Sepolia');

    setConnected(true);
  };

  // ==========================================
  // CONNECT WALLET
  // ==========================================

  const connectWallet = async () => {
    try {
      setLoading(true);
      setError('');

      if (!window.ethereum) {
        throw new Error(
          'MetaMask is not installed.'
        );
      }

      // ========================================
      // Connect MetaMask
      // ========================================

      await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      // ========================================
      // Check current network
      // ========================================

      let chainId =
        await window.ethereum.request({
          method: 'eth_chainId',
        });

      // ========================================
      // Sepolia
      //
      // Decimal: 11155111
      // Hex: 0xaa36a7
      // ========================================

      if (
        chainId !== '0xaa36a7'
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
        } catch (
          switchError: any
        ) {
          // ====================================
          // Sepolia does not exist in MetaMask
          // ====================================

          if (
            switchError?.code === 4902
          ) {
            await window.ethereum.request({
              method:
                'wallet_addEthereumChain',

              params: [
                {
                  chainId: '0xaa36a7',

                  chainName:
                    'Sepolia',

                  nativeCurrency: {
                    name:
                      'Sepolia Ether',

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
            throw new Error(
              'Please select the Sepolia network in MetaMask.'
            );
          }
        }

        // ======================================
        // Read chain again after switching
        // ======================================

        chainId =
          await window.ethereum.request({
            method: 'eth_chainId',
          });
      }

      // ========================================
      // Final network verification
      // ========================================

      if (
        chainId !== '0xaa36a7'
      ) {
        throw new Error(
          'MetaMask is not connected to Sepolia.'
        );
      }

      // ========================================
      // Get account
      // ========================================

      const accounts =
        await window.ethereum.request({
          method: 'eth_accounts',
        });

      if (
        !Array.isArray(accounts) ||
        !accounts[0]
      ) {
        throw new Error(
          'No MetaMask account is connected.'
        );
      }

      // ========================================
      // Load wallet information
      // ========================================

      await loadWallet(
        accounts[0]
      );
    } catch (err: any) {
      console.error(
        'Wallet connection failed:',
        err
      );

      setConnected(false);

      setError(
        err?.shortMessage ||
          err?.message ||
          'Failed to connect wallet.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DISCONNECT
  // ==========================================

  const disconnectWallet = () => {
    setConnected(false);
    setOpen(false);

    setAddress('');
    setBalance('');
    setNetwork('');
    setError('');
  };

  // ==========================================
  // COPY ADDRESS
  // ==========================================

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(
        address
      );
    }
  };

  // ==========================================
  // METAMASK EVENT LISTENERS
  // ==========================================

  useEffect(() => {
    if (!window.ethereum) {
      return;
    }

    const handleAccountsChanged =
      async (
        accounts: string[]
      ) => {
        try {
          setError('');

          if (
            accounts.length === 0
          ) {
            disconnectWallet();
            return;
          }

          await loadWallet(
            accounts[0]
          );
        } catch (err: any) {
          console.error(err);

          setConnected(false);

          setError(
            err?.message ||
              'Failed to load wallet.'
          );
        }
      };

    const handleChainChanged =
      () => {
        // Reload so the complete app
        // uses the new network
        window.location.reload();
      };

    window.ethereum.on(
      'accountsChanged',
      handleAccountsChanged
    );

    window.ethereum.on(
      'chainChanged',
      handleChainChanged
    );

    return () => {
      window.ethereum.removeListener(
        'accountsChanged',
        handleAccountsChanged
      );

      window.ethereum.removeListener(
        'chainChanged',
        handleChainChanged
      );
    };
  }, []);

  // ==========================================
  // NOT CONNECTED UI
  // ==========================================

  if (!connected) {
    return (
      <div>
        <button
          className="btn btn-primary"
          onClick={connectWallet}
          disabled={loading}
        >
          <Wallet size={17} />

          {loading
            ? 'Connecting...'
            : 'Connect Wallet'}
        </button>

        {error && (
          <div className="text-red-400 text-xs mt-2 max-w-xs">
            {error}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // CONNECTED UI
  // ==========================================

  return (
    <div className="relative">
      <button
        className="btn btn-secondary"
        onClick={() =>
          setOpen(!open)
        }
      >
        {shortAddress(address)}

        <ChevronDown size={16} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 card p-4 space-y-3 z-50">

          {/* Wallet */}
          <div className="text-sm">
            <div className="muted">
              Wallet
            </div>

            <div className="font-bold break-all">
              {shortAddress(address)}
            </div>
          </div>

          {/* Balance */}
          <div className="text-sm">
            <div className="muted">
              Balance
            </div>

            <div>
              {Number(
                balance
              ).toFixed(4)}{' '}
              ETH
            </div>
          </div>

          {/* Network */}
          <div className="text-sm">
            <div className="muted">
              Network
            </div>

            <div className="font-semibold text-cyan-400">
              {network}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">

            <button
              className="btn btn-secondary flex-1 text-sm"
              onClick={copyAddress}
            >
              <Copy size={14} />

              Copy
            </button>

            <button
              className="btn btn-secondary"
              onClick={
                disconnectWallet
              }
            >
              <LogOut size={14} />
            </button>

          </div>

        </div>
      )}
    </div>
  );
}