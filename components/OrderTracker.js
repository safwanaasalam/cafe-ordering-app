'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import BrandHeader from '@/components/BrandHeader';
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

const PAYMENT_BADGE_MAP = {
  paid: {
    label: 'Paid',
    classes: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-100 text-red-900 border-red-300',
  },
  pending: {
    label: 'Pending',
    classes: 'bg-amber-100 text-amber-950 border-amber-300',
  },
  refund_pending: {
    label: 'Refund Pending',
    classes: 'bg-amber-100 text-amber-950 border-amber-300',
  },
  refund_failed: {
    label: 'Refund Failed',
    classes: 'bg-red-100 text-red-900 border-red-300',
  },
  refunded: {
    label: 'Refunded',
    classes: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
};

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

  const paymentBadge =
    PAYMENT_BADGE_MAP[order?.paymentStatus] ?? PAYMENT_BADGE_MAP.pending;

  return (
    <div className="flex min-h-dvh flex-col">
      <BrandHeader />

      <main className="cafe-transaction mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="max-w-2xl">
          {loading ? (
            <p className="text-base text-[var(--text-muted)]">
              Loading order details...
            </p>
          ) : notFound ? (
            <div className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-8 text-center shadow-[var(--shadow-card)]">
              <h1 className="text-2xl font-bold text-[var(--text-espresso)]">
                Order not found
              </h1>
              <p className="mt-2 text-base text-[var(--text-muted)]">
                We couldn&apos;t find an order with reference {orderRef}.
              </p>
              <Link
                href="/menu"
                className="mt-5 inline-flex min-h-[48px] items-center rounded-full bg-[var(--accent-caramel)] px-6 text-base font-bold text-white hover:bg-[var(--accent-caramel-hover)]"
              >
                Back to Menu
              </Link>
            </div>
          ) : error && !order ? (
            <p
              role="alert"
              className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-5 text-base text-red-800"
            >
              {error}
            </p>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-extrabold text-[var(--text-espresso)]">
                  Order{' '}
                  <span className="font-mono text-[var(--accent-caramel)]">
                    #{order.ref}
                  </span>
                </h1>
                <Link
                  href="/menu"
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-5 text-base font-semibold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)]"
                >
                  Order Again
                </Link>
              </div>

              {order.status === 'Placed' &&
                order.paymentStatus !== 'paid' &&
                order.paymentDeadline && (
                  <PaymentCountdown paymentDeadline={order.paymentDeadline} />
                )}

              {/* Progress tracker or Cancelled state (single-level card, no nested card) */}
              <section className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-6 shadow-[var(--shadow-card)]">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-[var(--text-espresso)]">
                    Order Status
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--tint-sand)] px-3 py-1 text-sm font-semibold capitalize text-[var(--text-espresso)]">
                      {order.orderType}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-sm font-bold ${paymentBadge.classes}`}
                    >
                      {paymentBadge.label}
                    </span>
                  </div>
                </div>

                {order.status === 'Cancelled' ? (
                  <div className="border-t border-[var(--border-warm)] pt-4">
                    <span className="inline-flex rounded-full border border-red-300 bg-red-100 px-3 py-1 text-sm font-bold text-red-900">
                      Cancelled
                    </span>
                    <p className="mt-2 text-base font-bold text-red-800">
                      {order.paymentStatus === 'refunded'
                        ? 'This order was cancelled and your payment has been refunded.'
                        : order.paymentStatus === 'refund_pending'
                          ? 'This order was cancelled. Your refund is pending.'
                          : order.paymentStatus === 'refund_failed'
                            ? 'This order was cancelled. Refund processing failed and is being reviewed by our team.'
                            : order.paymentStatus === 'paid'
                              ? 'This order was cancelled. Your refund is pending review.'
                              : 'This order has been cancelled.'}
                    </p>
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {(order.orderType === 'pickup'
                      ? PICKUP_STEPS
                      : DELIVERY_STEPS
                    ).map((step, index, arr) => {
                      const currentStepIndex = arr.indexOf(order.status);
                      const isCompleted = index <= currentStepIndex;
                      const isCurrent = index === currentStepIndex;
                      return (
                        <li
                          key={step}
                          className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${
                            isCurrent ? 'bg-[var(--tint-peach)]' : ''
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                              isCurrent
                                ? 'bg-[var(--accent-caramel)] text-white'
                                : isCompleted
                                  ? 'bg-[#2B1B12] text-white'
                                  : 'border border-[var(--border-warm)] bg-white text-[var(--text-muted)]'
                            }`}
                          >
                            {index + 1}
                          </span>
                          <span
                            className={`text-base ${
                              isCurrent
                                ? 'font-bold text-[var(--text-espresso)]'
                                : isCompleted
                                  ? 'font-medium text-[var(--text-espresso)]'
                                  : 'text-[var(--text-muted)]'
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
              <section className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-6 shadow-[var(--shadow-card)]">
                <h2 className="mb-3 text-xl font-bold text-[var(--text-espresso)]">
                  Items
                </h2>
                <div className="space-y-2 text-base text-[var(--text-muted)]">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex justify-between"
                    >
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-medium text-[var(--text-espresso)]">
                        ₹{(Number(item.unitPrice) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-[var(--border-warm)] pt-3">
                    <span>Subtotal</span>
                    <span className="font-medium text-[var(--text-espresso)]">
                      ₹{Number(order.subtotal).toFixed(2)}
                    </span>
                  </div>
                  {(order.orderType === 'delivery' ||
                    Number(order.deliveryFee) > 0) && (
                    <div className="flex justify-between">
                      <span>Delivery fee</span>
                      <span className="font-medium text-[var(--text-espresso)]">
                        ₹{Number(order.deliveryFee).toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[var(--border-warm)] pt-3 text-lg font-bold text-[var(--text-espresso)]">
                    <span>Total</span>
                    <span>₹{Number(order.total).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span>Payment status</span>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-sm font-bold ${paymentBadge.classes}`}
                    >
                      {paymentBadge.label}
                    </span>
                  </div>
                </div>

                {order.paymentStatus !== 'paid' &&
                  order.status !== 'Cancelled' && (
                    <div className="mt-5 border-t border-[var(--border-warm)] pt-4">
                      <Link
                        href={`/pay/${order.ref}`}
                        className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--accent-caramel)] px-6 text-base font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                      >
                        Complete payment
                      </Link>
                    </div>
                  )}
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
