'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getRecentOrderRefs } from '@/lib/recentOrders';

/**
 * Displays the customer's recent orders as clean divider-separated rows, hidden when empty.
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
    <section className="mb-10">
      <h2 className="mb-2 text-base font-semibold text-[var(--text-muted)]">
        Your recent orders
      </h2>
      <div className="divide-y divide-[var(--border-warm)] border-y border-[var(--border-warm)]">
        {orders.map((order) => {
          const needsPayment =
            order.status === 'Placed' && order.paymentStatus !== 'paid';
          return (
            <div
              key={order.ref}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-base"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-[var(--text-espresso)]">
                  #{order.ref}
                </span>
                <span className="rounded-full bg-[var(--tint-sand)] px-2.5 py-0.5 text-sm font-medium text-[var(--text-espresso)]">
                  {order.status}
                </span>
              </div>
              <div className="flex items-center gap-4">
                {needsPayment && (
                  <Link
                    href={`/pay/${order.ref}`}
                    className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--accent-caramel)] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                  >
                    Pay now
                  </Link>
                )}
                <Link
                  href={`/order/${order.ref}`}
                  className="inline-flex min-h-[44px] items-center text-base font-medium text-[var(--text-espresso)] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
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
