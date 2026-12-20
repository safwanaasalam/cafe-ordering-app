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
    <section className="mb-8 rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
      <h2 className="mb-3 text-lg font-bold text-[var(--text-espresso)]">
        Your recent orders
      </h2>
      <div className="space-y-2.5">
        {orders.map((order) => {
          const needsPayment =
            order.status === 'Placed' && order.paymentStatus !== 'paid';
          return (
            <div
              key={order.ref}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 py-3 text-base"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-[var(--text-espresso)]">
                  #{order.ref}
                </span>
                <span className="rounded-full bg-[var(--tint-sand)] px-3 py-1 text-sm font-medium text-[var(--text-espresso)]">
                  {order.status}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {needsPayment && (
                  <Link
                    href={`/pay/${order.ref}`}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-4 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                  >
                    Pay now
                  </Link>
                )}
                <Link
                  href={`/order/${order.ref}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-4 text-sm font-semibold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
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
