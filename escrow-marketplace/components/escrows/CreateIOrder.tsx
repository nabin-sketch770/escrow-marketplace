"use client";

import { useState } from "react";
import { createEscrowOrder } from "@/lib/Escrow";

export default function CreateOrder() {
  const [seller, setSeller] = useState(
    "0x7e4b4b3523b9E1B63b34dDCd534FbFF41f4dB4c8"
  );

  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");

  const handleCreateOrder = async () => {
  try {
    if (!seller) {
      setStatus("Please enter seller address");
      return;
    }

    if (!amount) {
      setStatus("Please enter amount");
      return;
    }

    setStatus("Waiting for MetaMask...");

    console.log("SELLER:", seller);
    console.log("AMOUNT:", amount);

    const tx = await createEscrowOrder(seller, amount);

    if (!tx) {
      setStatus("Wallet connection failed");
      return;
    }

    setStatus("Transaction confirmed!");

    console.log("Transaction hash:", tx.hash);
   } catch (error) {
    console.error(error);

    if (error instanceof Error) {
      setStatus(error.message);
    } else {
      setStatus("Transaction failed or rejected");
    }
   }
  };

  return (
    <div className="card p-6 max-w-xl">
      <h2 className="text-2xl font-black">
        Create Escrow Order
      </h2>

      <p className="muted text-sm mt-2">
        Send payment to the escrow contract.
      </p>

      <div className="mt-5">
        <label className="text-sm font-medium">
          Seller Address
        </label>

        <input
          type="text"
          value={seller}
          onChange={(e) => setSeller(e.target.value)}
          placeholder="0x..."
          className="w-full mt-2"
        />
      </div>

      <div className="mt-4">
        <label className="text-sm font-medium">
          Amount (ETH)
        </label>

        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.01"
          className="w-full mt-2"
        />
      </div>

      <button
        type="button"
        onClick={handleCreateOrder}
        className="btn btn-primary mt-5"
      >
        Create Order
      </button>

      {status && (
        <p className="text-sm mt-4">
          {status}
        </p>
      )}
    </div>
  );

  
}