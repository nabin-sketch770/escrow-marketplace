import {
  Contract,
  parseEther,
  isAddress,
} from "ethers";

import {
  getProvider,
  getSigner,
} from "./ethereum";

import EscrowABI from "../abi/Escrow.json";

// ======================================================
// Contract Configuration
// ======================================================

const ESCROW_ADDRESS =
  process.env.NEXT_PUBLIC_ESCROW_ADDRESS;

if (!ESCROW_ADDRESS) {
  throw new Error(
    "NEXT_PUBLIC_ESCROW_ADDRESS is not configured."
  );
}


// ======================================================
// Get Escrow Contract
// ======================================================

export const getEscrowContract = async (
  write = false
) => {
  // -----------------------------------------------
  // Write Contract
  // -----------------------------------------------

  if (write) {
    const signer = await getSigner();

    if (!signer) {
      return null;
    }

    return new Contract(
      ESCROW_ADDRESS,
      EscrowABI.abi,
      signer
    );
  }

  // -----------------------------------------------
  // Read Contract
  // -----------------------------------------------

  const provider = getProvider();

  if (!provider) {
    return null;
  }

  return new Contract(
    ESCROW_ADDRESS,
    EscrowABI.abi,
    provider
  );
};


// ======================================================
// Escrow Balance
// ======================================================

export const getEscrowBalance = async () => {
  const contract =
    await getEscrowContract(false);

  if (!contract) {
    return null;
  }

  return await contract.getContractBalance();
};


// ======================================================
// Create Order
// ======================================================

export const createEscrowOrder = async (
  seller: string,
  amount: string
) => {
  // Validate seller address
  if (!isAddress(seller)) {
    throw new Error(
      "Invalid seller address. Please enter a valid Ethereum address."
    );
  }

  // Validate ETH amount
  if (!amount || Number(amount) <= 0) {
    throw new Error(
      "Please enter a valid ETH amount."
    );
  }

  const contract =
    await getEscrowContract(true);

  if (!contract) {
    throw new Error(
      "Wallet is not connected."
    );
  }

  const tx = await contract.createOrder(
    seller,
    {
      value: parseEther(amount),
    }
  );

  await tx.wait();

  return tx;
};


// ======================================================
// Read Order Data
// ======================================================

export const getNextOrderId = async () => {
  const contract =
    await getEscrowContract(false);

  if (!contract) {
    return null;
  }

  return await contract.nextOrderId();
};


export const getOrderFromBlockchain = async (
  orderId: number
) => {
  const contract =
    await getEscrowContract(false);

  if (!contract) {
    return null;
  }

  return await contract.orders(orderId);
};


// ======================================================
// Read All Orders
// ======================================================

export const getBlockchainOrders = async () => {
  const contract =
    await getEscrowContract(false);

  if (!contract) {
    return [];
  }

  const nextOrderId =
    await contract.nextOrderId();

  const orders = [];

  for (
    let i = 0;
    i < Number(nextOrderId);
    i++
  ) {
    const order =
      await contract.orders(i);

    orders.push({
      orderId: i,
      buyer: order.buyer,
      seller: order.seller,
      amount: order.amount,
    });
  }

  return orders;
};


// ======================================================
// Arbiter
// ======================================================

export const getArbiter = async () => {
  const contract =
    await getEscrowContract(false);

  if (!contract) {
    return null;
  }

  return await contract.arbiter();
};


// ======================================================
// Get Dispute Data
// ======================================================

export const getDispute = async (
  orderId: number
) => {
  const contract =
    await getEscrowContract(false);

  if (!contract) {
    return null;
  }

  return await contract.disputes(orderId);
};


// ======================================================
// Get All Disputed Orders
// ======================================================

export const getAllDisputedOrders = async () => {
  const contract =
    await getEscrowContract(false);

  if (!contract) {
    return [];
  }

  const nextOrderId =
    await contract.nextOrderId();

  const disputedOrders = [];

  for (
    let i = 0;
    i < Number(nextOrderId);
    i++
  ) {
    const order =
      await contract.orders(i);

    /*
      Contract Status:

      0 = PAID
      1 = SHIPPED
      2 = DELIVERED
      3 = COMPLETED
      4 = DISPUTED
      5 = REFUNDED
    */

    if (Number(order.status) !== 4) {
      continue;
    }

    const dispute =
      await contract.disputes(i);

    disputedOrders.push({
      orderId: i,

      buyer: order.buyer,
      seller: order.seller,
      amount: order.amount,

      openedBy: dispute.openedBy,
      reason: dispute.reason,

      buyerEvidence:
        dispute.buyerEvidence,

      sellerEvidence:
        dispute.sellerEvidence,

      decision:
        Number(dispute.decision),

      resolved:
        dispute.resolved,
    });
  }

  return disputedOrders;
};


// ======================================================
// Resolve Dispute — Buyer Wins
// ======================================================

export const resolveDisputeForBuyer = async (
  orderId: number
) => {
  const contract =
    await getEscrowContract(true);

  if (!contract) {
    return null;
  }

  const tx =
    await contract.resolveDisputeForBuyer(
      orderId
    );

  await tx.wait();

  return tx;
};


// ======================================================
// Resolve Dispute — Seller Wins
// ======================================================

export const resolveDisputeForSeller = async (
  orderId: number
) => {
  const contract =
    await getEscrowContract(true);

  if (!contract) {
    return null;
  }

  const tx =
    await contract.resolveDisputeForSeller(
      orderId
    );

  await tx.wait();

  return tx;
};


// ======================================================
// Submit Buyer Evidence
// ======================================================

export const submitBuyerEvidence = async (
  orderId: number,
  evidence: string
) => {
  const contract =
    await getEscrowContract(true);

  if (!contract) {
    return null;
  }

  const tx =
    await contract.submitBuyerEvidence(
      orderId,
      evidence
    );

  await tx.wait();

  return tx;
};


// ======================================================
// Submit Seller Evidence
// ======================================================

export const submitSellerEvidence = async (
  orderId: number,
  evidence: string
) => {
  const contract =
    await getEscrowContract(true);

  if (!contract) {
    return null;
  }

  const tx =
    await contract.submitSellerEvidence(
      orderId,
      evidence
    );

  await tx.wait();

  return tx;
};
