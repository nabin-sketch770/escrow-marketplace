'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
} from 'lucide-react';
import { formatEther } from 'ethers';
import { useParams } from 'next/navigation';

import {
  getEscrowContract,
  getOrderFromBlockchain,
  getDispute,
  getArbiter,
  submitBuyerEvidence,
  submitSellerEvidence,
  resolveDisputeForBuyer,
  resolveDisputeForSeller,
} from '@/lib/Escrow';

import { EscrowStatus } from '@/components/escrow/EscrowStatus';
import { OrderTimeline } from '@/components/order/OrderTimeline';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';

type BlockchainOrder = {
  buyer: string;
  seller: string;
  amount: bigint;
  status: bigint;
};

type BlockchainDispute = {
  openedBy: string;
  reason: string;
  buyerEvidence: string;
  sellerEvidence: string;
  decision: bigint;
  resolved: boolean;
};

export default function OrderDetails() {
  const { id } = useParams<{ id: string }>();

  const [order, setOrder] =
    useState<BlockchainOrder | null>(null);

  const [disputeData, setDisputeData] =
    useState<BlockchainDispute | null>(null);

  const [arbiter, setArbiter] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  const [dispute, setDispute] =
    useState(false);

  const [disputeCategory, setDisputeCategory] =
    useState('Item not received');

  const [disputeDescription, setDisputeDescription] =
    useState('');

  const [evidence, setEvidence] =
    useState('');

  const [account, setAccount] =
    useState('');

  const [processing, setProcessing] =
    useState(false);

  const [error, setError] =
    useState('');

  const [success, setSuccess] =
    useState('');

  const orderId = Number(id);

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError('');

      const data =
        await getOrderFromBlockchain(orderId);

      if (!data) {
        setOrder(null);
        return;
      }

      setOrder({
        buyer: data.buyer,
        seller: data.seller,
        amount: data.amount,
        status: data.status,
      });

      // -----------------------------------------------
      // Load Arbiter
      // -----------------------------------------------

      const arbiterAddress =
        await getArbiter();

      if (arbiterAddress) {
        setArbiter(arbiterAddress);
      }

      // -----------------------------------------------
      // Load Dispute
      // -----------------------------------------------

      if (Number(data.status) === 4) {
        const dispute =
          await getDispute(orderId);

        if (dispute) {
          setDisputeData({
            openedBy: dispute.openedBy,
            reason: dispute.reason,
            buyerEvidence:
              dispute.buyerEvidence,
            sellerEvidence:
              dispute.sellerEvidence,
            decision: dispute.decision,
            resolved: dispute.resolved,
          });
        }
      } else {
        setDisputeData(null);
      }

      // -----------------------------------------------
      // Load Connected Account
      // -----------------------------------------------

      if (
        typeof window !== 'undefined' &&
        window.ethereum
      ) {
        const accounts =
          await window.ethereum.request({
            method: 'eth_accounts',
          });

        if (
          Array.isArray(accounts) &&
          accounts[0]
        ) {
          setAccount(accounts[0]);
        }
      }

    } catch (err) {
      console.error(err);

      setError(
        'Failed to load order from blockchain.'
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!Number.isNaN(orderId)) {
      loadOrder();
    }
  }, [orderId]);


  if (loading) {
    return (
      <main className="container py-20">
        <div className="card p-10 text-center">
          Loading order from blockchain...
        </div>
      </main>
    );
  }


  if (!order) {
    return (
      <main className="container py-20">
        <div className="card p-10 text-center">
          Order not found on blockchain.
        </div>
      </main>
    );
  }


  const statusNumber =
    Number(order.status);


  const status =
    statusNumber === 0
      ? 'PAID'
      : statusNumber === 1
        ? 'SHIPPED'
        : statusNumber === 2
          ? 'DELIVERED'
          : statusNumber === 3
            ? 'COMPLETED'
            : statusNumber === 4
              ? 'DISPUTED'
              : 'REFUNDED';


  const orderStatusLabel =
    status === 'PAID'
      ? 'Payment Locked'
      : status === 'SHIPPED'
        ? 'Shipped'
        : status === 'DELIVERED'
          ? 'Delivered'
          : status === 'COMPLETED'
            ? 'Completed'
            : status === 'DISPUTED'
              ? 'Disputed'
              : 'Refunded';


  const isBuyer =
    !!account &&
    account.toLowerCase() ===
      order.buyer.toLowerCase();


  const isSeller =
    !!account &&
    account.toLowerCase() ===
      order.seller.toLowerCase();


  // -----------------------------------------------
  // Check if connected wallet is Arbiter
  // -----------------------------------------------

  const isArbiter =
    !!account &&
    !!arbiter &&
    account.toLowerCase() ===
      arbiter.toLowerCase();


  const executeTransaction = async (
    action: (contract: any) => Promise<any>
  ) => {
    try {
      setProcessing(true);
      setError('');
      setSuccess('');

      const contract =
        await getEscrowContract(true);

      if (!contract) {
        throw new Error(
          'Wallet is not connected.'
        );
      }

      console.log(
        '1. Sending transaction...'
      );

      const tx =
        await action(contract);

      console.log(
        '2. Transaction sent:',
        tx.hash
      );

      const receipt =
        await tx.wait();

      console.log(
        '3. Transaction mined:',
        receipt
      );

      setSuccess(
        'Transaction completed successfully.'
      );

      // Reload blockchain state
      try {
        await loadOrder();

        console.log(
          '4. Order reloaded'
        );

      } catch (reloadError) {
        console.error(
          'Order reload failed:',
          reloadError
        );
      }

    } catch (err: any) {
      console.error(
        'Actual transaction error:',
        err
      );

      setError(
        err?.reason ||
          err?.shortMessage ||
          err?.message ||
          'Transaction failed.'
      );

    } finally {
      setProcessing(false);
    }
  };


  const handleShip = async () => {
    await executeTransaction(
      (contract) =>
        contract.shipOrder(orderId)
    );
  };


  const handleDelivery = async () => {
    await executeTransaction(
      (contract) =>
        contract.confirmDelivery(orderId)
    );
  };


  const handleRelease = async () => {
    await executeTransaction(
      (contract) =>
        contract.releasePayment(orderId)
    );
  };


  const handleDispute = async () => {
    if (!disputeDescription.trim()) {
      setError(
        'Please describe the problem before submitting the dispute.'
      );

      return;
    }

    const reason =
      `${disputeCategory}: ${disputeDescription.trim()}`;

    setDispute(false);

    await executeTransaction(
      (contract) =>
        contract.openDispute(
          orderId,
          reason
        )
    );

    setDisputeDescription('');
  };


  const handleSubmitEvidence = async () => {
    if (!evidence.trim()) {
      setError(
        'Please enter evidence before submitting.'
      );

      return;
    }

    try {
      setProcessing(true);
      setError('');
      setSuccess('');

      if (isBuyer) {

        await submitBuyerEvidence(
          orderId,
          evidence.trim()
        );

        setSuccess(
          'Buyer evidence submitted successfully.'
        );

      } else if (isSeller) {

        await submitSellerEvidence(
          orderId,
          evidence.trim()
        );

        setSuccess(
          'Seller evidence submitted successfully.'
        );

      } else {

        throw new Error(
          'Only the buyer or seller can submit evidence.'
        );
      }

      setEvidence('');

      await loadOrder();

    } catch (err: any) {
      console.error(err);

      setError(
        err?.reason ||
          err?.shortMessage ||
          err?.message ||
          'Failed to submit evidence.'
      );

    } finally {
      setProcessing(false);
    }
  };


  // ======================================================
  // Arbiter Resolution
  // ======================================================

  const handleBuyerWins = async () => {
    if (!isArbiter) {
      setError(
        'Only the arbiter can resolve this dispute.'
      );

      return;
    }

    await executeTransaction(
      async () => {
        const tx =
          await resolveDisputeForBuyer(
            orderId
          );

        if (!tx) {
          throw new Error(
            'Failed to resolve dispute for buyer.'
          );
        }

        return tx;
      }
    );
  };


  const handleSellerWins = async () => {
    if (!isArbiter) {
      setError(
        'Only the arbiter can resolve this dispute.'
      );

      return;
    }

    await executeTransaction(
      async () => {
        const tx =
          await resolveDisputeForSeller(
            orderId
          );

        if (!tx) {
          throw new Error(
            'Failed to resolve dispute for seller.'
          );
        }

        return tx;
      }
    );
  };


  return (
    <main className="container py-10">

      {/* ================================================== */}
      {/* Header */}
      {/* ================================================== */}

      <div className="flex flex-col md:flex-row md:justify-between gap-3">

        <div>

          <p className="text-violet-300 text-sm font-bold">
            ORDER DETAILS
          </p>

          <h1 className="text-4xl font-black">
            Order #{orderId}
          </h1>

        </div>


        <Badge
          tone={
            status === 'COMPLETED'
              ? 'green'
              : status === 'DISPUTED'
                ? 'red'
                : 'violet'
          }
        >
          {orderStatusLabel}
        </Badge>

      </div>


      {/* ================================================== */}
      {/* Error */}
      {/* ================================================== */}

      {error && (
        <div className="card p-4 mt-5 text-red-400">
          {error}
        </div>
      )}


      {/* ================================================== */}
      {/* Success */}
      {/* ================================================== */}

      {success && (
        <div className="card p-4 mt-5 text-green-400">
          {success}
        </div>
      )}


      <div className="grid lg:grid-cols-[1fr_380px] gap-7 mt-8">

        <div className="space-y-6">

          <EscrowStatus status={status} />


          {/* ================================================== */}
          {/* Order Information */}
          {/* ================================================== */}

          <div className="card p-6">

            <h2 className="font-bold text-lg">
              Order Information
            </h2>

            <div className="grid sm:grid-cols-2 gap-4 mt-4 text-sm">

              <div>

                <span className="muted">
                  Buyer
                </span>

                <div className="font-mono break-all">
                  {order.buyer}
                </div>

              </div>


              <div>

                <span className="muted">
                  Seller
                </span>

                <div className="font-mono break-all">
                  {order.seller}
                </div>

              </div>


              <div>

                <span className="muted">
                  Product
                </span>

                <div>
                  Blockchain Escrow Order
                </div>

              </div>


              <div>

                <span className="muted">
                  Amount
                </span>

                <div>
                  {formatEther(order.amount)} ETH
                </div>

              </div>

            </div>

          </div>


          {/* ================================================== */}
          {/* Action Buttons */}
          {/* ================================================== */}

          <div className="flex flex-wrap gap-3">

            {status === 'PAID' &&
              isSeller && (

                <button
                  className="btn btn-primary"
                  disabled={processing}
                  onClick={handleShip}
                >

                  <PackageCheck size={16} />

                  {processing
                    ? 'Processing...'
                    : 'Mark as Shipped'}

                </button>

              )}


            {status === 'SHIPPED' &&
              isBuyer && (

                <button
                  className="btn btn-primary"
                  disabled={processing}
                  onClick={handleDelivery}
                >

                  <PackageCheck size={16} />

                  {processing
                    ? 'Processing...'
                    : 'Confirm Delivery'}

                </button>

              )}


            {status === 'DELIVERED' &&
              isBuyer && (

                <button
                  className="btn btn-primary"
                  disabled={processing}
                  onClick={handleRelease}
                >

                  <CheckCircle2 size={16} />

                  {processing
                    ? 'Processing...'
                    : 'Release Payment'}

                </button>

              )}


            {(status === 'PAID' ||
              status === 'SHIPPED') &&
              (isBuyer || isSeller) && (

                <button
                  className="btn btn-secondary"
                  disabled={processing}
                  onClick={() =>
                    setDispute(true)
                  }
                >

                  <AlertTriangle size={16} />

                  Open Dispute

                </button>

              )}

          </div>


          {/* ================================================== */}
          {/* Dispute */}
          {/* ================================================== */}

          {status === 'DISPUTED' &&
            disputeData && (

              <div className="card p-6">

                <h2 className="text-xl font-bold">
                  Dispute
                </h2>


                <div className="mt-5">

                  <p className="text-sm muted">
                    Reason
                  </p>

                  <div className="card p-4 mt-2">
                    {disputeData.reason}
                  </div>

                </div>


                <div className="grid md:grid-cols-2 gap-5 mt-5">

                  <div>

                    <p className="text-sm muted">
                      Buyer Evidence
                    </p>

                    <div className="card p-4 mt-2 min-h-24 text-sm">
                      {disputeData.buyerEvidence ||
                        'No buyer evidence submitted yet.'}
                    </div>

                  </div>


                  <div>

                    <p className="text-sm muted">
                      Seller Evidence
                    </p>

                    <div className="card p-4 mt-2 min-h-24 text-sm">
                      {disputeData.sellerEvidence ||
                        'No seller evidence submitted yet.'}
                    </div>

                  </div>

                </div>


                {/* ================================================== */}
                {/* Buyer / Seller Evidence */}
                {/* ================================================== */}

                {!disputeData.resolved &&
                  (isBuyer || isSeller) && (

                    <div className="mt-6 pt-5 border-t border-white/10">

                      <h3 className="font-bold mb-3">
                        Submit Evidence
                      </h3>


                      <textarea
                        className="input min-h-32"
                        placeholder={
                          isBuyer
                            ? 'Enter your evidence as the buyer...'
                            : 'Enter your evidence as the seller...'
                        }
                        value={evidence}
                        onChange={(e) =>
                          setEvidence(
                            e.target.value
                          )
                        }
                      />


                      <button
                        className="btn btn-primary mt-3"
                        disabled={
                          processing ||
                          !evidence.trim()
                        }
                        onClick={
                          handleSubmitEvidence
                        }
                      >

                        {processing
                          ? 'Submitting...'
                          : isBuyer
                            ? 'Submit Buyer Evidence'
                            : 'Submit Seller Evidence'}

                      </button>

                    </div>

                  )}


                {/* ================================================== */}
                {/* ARBITER RESOLUTION */}
                {/* ================================================== */}

                {!disputeData.resolved &&
                  isArbiter && (

                    <div className="mt-6 pt-5 border-t border-white/10">

                      <div className="mb-4">

                        <h3 className="font-bold text-lg">
                          Arbiter Resolution
                        </h3>

                        <p className="text-sm muted mt-1">
                          Review the evidence and choose
                          which party wins the dispute.
                        </p>

                      </div>


                      <div className="flex flex-wrap gap-3">

                        {/* Buyer Wins */}

                        <button
                          className="btn btn-primary"
                          disabled={processing}
                          onClick={handleBuyerWins}
                        >

                          <CheckCircle2 size={16} />

                          {processing
                            ? 'Processing...'
                            : 'Buyer Wins — Refund Buyer'}

                        </button>


                        {/* Seller Wins */}

                        <button
                          className="btn btn-secondary"
                          disabled={processing}
                          onClick={handleSellerWins}
                        >

                          <CheckCircle2 size={16} />

                          {processing
                            ? 'Processing...'
                            : 'Seller Wins — Release Payment'}

                        </button>

                      </div>


                      {/* Arbiter Address */}

                      <div className="mt-4 text-xs muted">

                        Connected Arbiter:

                        <span className="font-mono ml-2 break-all">
                          {arbiter}
                        </span>

                      </div>

                    </div>

                  )}

              </div>

            )}


        </div>


        {/* ================================================== */}
        {/* Escrow Lifecycle */}
        {/* ================================================== */}

        <div className="card p-6">

          <h2 className="font-bold mb-4">
            Escrow lifecycle
          </h2>

          <OrderTimeline
            active={
              status === 'PAID'
                ? 1
                : status === 'SHIPPED'
                  ? 3
                  : status === 'DELIVERED'
                    ? 4
                    : 5
            }
          />

        </div>

      </div>


      {/* ================================================== */}
      {/* Open Dispute Modal */}
      {/* ================================================== */}

      <Modal
        open={dispute}
        onClose={() =>
          setDispute(false)
        }
        title="Open Dispute"
      >

        <div className="space-y-4">

          <div>

            <label className="block text-sm mb-2">
              Dispute Reason
            </label>

            <select
              className="input"
              value={disputeCategory}
              onChange={(e) =>
                setDisputeCategory(
                  e.target.value
                )
              }
            >

              <option>
                Item not received
              </option>

              <option>
                Item differs from listing
              </option>

              <option>
                Damaged item
              </option>

              <option>
                Other
              </option>

            </select>

          </div>


          <div>

            <label className="block text-sm mb-2">
              Description
            </label>

            <textarea
              className="input min-h-28"
              placeholder="Describe the problem..."
              value={disputeDescription}
              onChange={(e) =>
                setDisputeDescription(
                  e.target.value
                )
              }
            />

          </div>


          <button
            className="btn btn-primary w-full"
            disabled={
              processing ||
              !disputeDescription.trim()
            }
            onClick={handleDispute}
          >

            {processing
              ? 'Processing...'
              : 'Submit Dispute'}

          </button>

        </div>

      </Modal>

    </main>
  );
}