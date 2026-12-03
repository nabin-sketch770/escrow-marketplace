"use client";

import { useState } from "react";
import { formatEther } from "ethers";
import { getEscrowBalance } from "@/lib/Escrow";

export default function EscrowBalance() {
  const [balance, setBalance] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const checkBalance = async (): Promise<void> => {
    try {
      setLoading(true);
      setError("");

      const result = await getEscrowBalance();

      if (result === null) {
        setError("Provider not available");
        return;
      }

      const formattedBalance: string = formatEther(result);

      setBalance(formattedBalance);
    } catch (err: unknown) {
      console.error(err);
      setError("Failed to read contract balance");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-5">
      <h3 className="font-bold">Escrow Contract</h3>

      <button
        onClick={checkBalance}
        disabled={loading}
        className="btn btn-primary mt-4"
      >
        {loading ? "Reading..." : "Check Contract Balance"}
      </button>

      {balance !== null && (
        <p className="muted mt-4">
          Contract Balance:{" "}
          <span className="text-white font-bold">
            {balance} ETH
          </span>
        </p>
      )}

      {error && (
        <p className="text-red-400 mt-3">
          {error}
        </p>
      )}
    </div>
  );
}