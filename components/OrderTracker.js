'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CAFE_NAME } from '@/lib/siteConfig';
import PaymentCountdown from '@/components/PaymentCountdown';

const DELIVERY_STEPS = [
  'Placed',
  'Accepted',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
];

const PICKUP_STEPS = ['Placed', 'Accepted', 'Preparing', 'Ready', 'Delivered'];

/**
 * Client component that fetches and polls an order's live status every 15 seconds.
 */
export default function OrderTracker({ orderRef }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderRef)}`, {
          cache: 'no-store',
        });

        if (!active) return;

        if (res.status === 404 || res.status === 400) {
          setNotFound(true);
          setOrder(null);
          setError('');
          return;
        }

        if (!res.ok) {
          setError('Unable to load order status right now.');
          return;
        }

        const data = await res.json();
        if (!active) return;
        setOrder(data);
        setNotFound(false);
        setError('');
      } catch {
        if (active) {
          setError('Network error while checking order status.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchOrder();
    const interval = setInterval(fetchOrder, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [orderRef]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <p className="text-sm text-stone-600">Loading order details...</p>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-center">
          <h1 className="text-xl font-bold text-stone-900">Order not found</h1>
          <p className="mt-2 text-sm text-stone-600">
            We couldn&apos;t find an order with reference {orderRef}.
          </p>
          <Link
            href="/menu"
            className="mt-4 inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
          >
            Back to Menu
          </Link>
        </div>
      </main>
    );
  }

  if (error && !order) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      </main>
    );
  }

  const steps = order.orderType === 'pickup' ? PICKUP_STEPS : DELIVERY_STEPS;
  const currentStepIndex = steps.indexOf(order.status);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <header className="mb-6 flex items-center justify-between border-b border-stone-200 pb-4">
        <div>
          <p className="text-sm font-medium text-amber-700">{CAFE_NAME}</p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">
            Order #{order.ref}
          </h1>
        </div>
        <Link
          href="/menu"
          className="text-sm font-medium text-stone-700 underline hover:text-stone-900"
        >
          Order Again
        </Link>
      </header>

      <div className="space-y-6">
        {order.status === 'Placed' &&
          order.paymentStatus !== 'paid' &&
          order.paymentDeadline && (
            <PaymentCountdown paymentDeadline={order.paymentDeadline} />
          )}

        {/* Progress tracker or Cancelled banner */}
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-stone-900">
              Order Status
            </h2>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium capitalize text-stone-700">
              {order.orderType}
            </span>
          </div>

          {order.status === 'Cancelled' ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
              <p className="text-base font-semibold text-red-700">Cancelled</p>
              <p className="mt-1 text-xs text-red-600">
                This order has been cancelled.
              </p>
            </div>
          ) : (
            <ol className="space-y-2.5">
              {steps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                return (
                  <li key={step} className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isCompleted
                          ? 'bg-stone-900 text-white'
                          : 'border border-stone-300 bg-white text-stone-400'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span
                      className={`text-sm ${
                        isCurrent
                          ? 'font-semibold text-stone-900'
                          : isCompleted
                            ? 'text-stone-800'
                            : 'text-stone-400'
                      }`}
                    >
                      {step}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Items & Totals */}
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="mb-3 text-base font-semibold text-stone-900">Items</h2>
          <div className="space-y-2 text-sm text-stone-700">
            {order.items.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="flex justify-between">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>
                  ₹{(Number(item.unitPrice) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="border-t border-stone-200 pt-2 flex justify-between">
              <span>Subtotal</span>
              <span>₹{Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery fee</span>
              <span>₹{Number(order.deliveryFee).toFixed(2)}</span>
            </div>
            <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-semibold text-stone-900">
              <span>Total</span>
              <span>₹{Number(order.total).toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 text-sm text-stone-700">
              <span>Payment status</span>
              <span className="font-semibold text-stone-900">
                {order.paymentStatus === 'paid'
                  ? 'Paid'
                  : order.paymentStatus === 'failed'
                    ? 'Failed'
                    : 'Pending'}
              </span>
            </div>
          </div>

          {order.paymentStatus !== 'paid' && order.status !== 'Cancelled' && (
            <div className="mt-4 border-t border-stone-200 pt-3">
              <Link
                href={`/pay/${order.ref}`}
                className="inline-block w-full rounded-lg bg-stone-900 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-stone-800"
              >
                Complete payment
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
