'use client';

import { useEffect, useState } from 'react';
import {
  getNextOrderId,
  getOrderFromBlockchain,
} from '@/lib/Escrow';

export default function TestOrder() {
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const test = async () => {
      try {
        const nextId = await getNextOrderId();

        console.log('Next Order ID:', nextId?.toString());

        if (nextId && Number(nextId) > 0) {
          const order = await getOrderFromBlockchain(0);

          console.log('Order #0:', order);

          setResult({
            nextOrderId: nextId.toString(),
            order: {
              buyer: order.buyer,
              seller: order.seller,
              amount: order.amount.toString(),
              status: Number(order.status),
            },
          });
        } else {
          setResult({
            nextOrderId: '0',
            message: 'No orders found',
          });
        }
      } catch (error) {
        console.error(error);
        setResult({
          error: String(error),
        });
      }
    };

    test();
  }, []);

  return (
    <main className="container py-10">
      <h1 className="text-3xl font-bold mb-6">
        Blockchain Order Test
      </h1>

      <pre className="card p-5 overflow-auto">
        {JSON.stringify(result, null, 2)}
      </pre>
    </main>
  );
}