'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getRecentOrderRefs } from '@/lib/recentOrders';

/**
 * Displays the customer's recent orders from localStorage with live status and links.
 */
export default function RecentOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;
    const refs = getRecentOrderRefs();
    if (refs.length === 0) return;

    async function loadRecent() {
      const results = await Promise.all(
        refs.map(async (ref) => {
          try {
            const res = await fetch(`/api/orders/${encodeURIComponent(ref)}`, {
              cache: 'no-store',
            });
            if (!res.ok) return null;
            return await res.json();
          } catch {
            return null;
          }
        })
      );

      if (active) {
        setOrders(results.filter(Boolean));
      }
    }

    loadRecent();
    return () => {
      active = false;
    };
  }, []);

  if (orders.length === 0) {
    return null;
  }

  return (
    <section className="mb-8 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
      <h2 className="mb-3 text-base font-semibold text-stone-900">
        Your recent orders
      </h2>
      <div className="space-y-2">
        {orders.map((order) => {
          const needsPayment =
            order.status === 'Placed' && order.paymentStatus !== 'paid';
          return (
            <div
              key={order.ref}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-100 bg-stone-50 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-stone-900">
                  #{order.ref}
                </span>
                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs font-medium text-stone-800">
                  {order.status}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {needsPayment && (
                  <Link
                    href={`/pay/${order.ref}`}
                    className="text-xs font-semibold text-amber-800 underline hover:text-amber-900"
                  >
                    Pay now
                  </Link>
                )}
                <Link
                  href={`/order/${order.ref}`}
                  className="text-xs font-semibold text-stone-800 underline hover:text-stone-900"
                >
                  View order
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
