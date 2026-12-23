'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BrandHeader from '@/components/BrandHeader';
import PaymentCountdown from '@/components/PaymentCountdown';

/**
 * Simulated payment page for test mode; updates payment status via POST /api/payments/mock.
 */
export default function MockPaymentClient({ orderRef }) {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [failedNotice, setFailedNotice] = useState(false);
  const [expired, setExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
          return;
        }

        if (!res.ok) {
          setError('Unable to load order details.');
          return;
        }

        const data = await res.json();
        if (!active) return;
        setOrder(data);
      } catch {
        if (active) {
          setError('Network error while loading order.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchOrder();
    return () => {
      active = false;
    };
  }, [orderRef]);

  async function handleMockPayment(result) {
    setError('');
    setFailedNotice(false);
    setSubmitting(true);

    try {
      const res = await fetch('/api/payments/mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: order.ref, result }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to process mock payment.');
        setSubmitting(false);
        return;
      }

      if (result === 'failed') {
        setOrder((prev) =>
          prev ? { ...prev, paymentStatus: data.paymentStatus } : prev
        );
        setFailedNotice(true);
        setSubmitting(false);
        return;
      }

      router.push(`/order/${order.ref}`);
    } catch {
      setError('Network error while processing payment.');
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <BrandHeader />

      <main className="cafe-transaction mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="max-w-2xl">
          {loading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-8 text-center shadow-[var(--shadow-card)]"
            >
              <span
                aria-hidden="true"
                className="mb-3 h-7 w-7 animate-spin rounded-full border-3 border-[var(--border-warm)] border-t-[var(--accent-caramel)]"
              />
              <p className="text-base font-medium text-[var(--text-muted)]">
                Loading payment details…
              </p>
            </div>
          ) : notFound ? (
            <div className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-8 text-center shadow-[var(--shadow-card)]">
              <h1 className="text-2xl font-bold text-[var(--text-espresso)]">
                Order not found
              </h1>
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
            <div className="space-y-5">
              <h1 className="text-3xl font-extrabold text-[var(--text-espresso)]">
                Payment for Order{' '}
                <span className="font-mono text-[var(--accent-caramel)]">
                  #{order.ref}
                </span>
              </h1>

              <div
                role="status"
                className="rounded-2xl border border-amber-300 bg-[var(--tint-peach)] px-4 py-3.5 text-base font-bold text-[var(--text-espresso)]"
              >
                TEST MODE: no real payment is taken.
              </div>

              {order.status === 'Placed' &&
                order.paymentStatus !== 'paid' &&
                order.paymentDeadline && (
                  <PaymentCountdown
                    paymentDeadline={order.paymentDeadline}
                    onExpire={() => setExpired(true)}
                  />
                )}

              <section className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-6 shadow-[var(--shadow-card)]">
                <h2 className="mb-3 text-xl font-bold text-[var(--text-espresso)]">
                  Order Summary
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
                </div>
              </section>

              {order.paymentStatus === 'paid' ? (
                <section className="rounded-[var(--radius-card)] border border-emerald-300 bg-emerald-50 p-6 text-center">
                  <span className="inline-flex rounded-full bg-emerald-200 px-3 py-1 text-sm font-bold text-emerald-950">
                    Paid
                  </span>
                  <p className="mt-2 text-lg font-bold text-emerald-900">
                    Already paid
                  </p>
                  <Link
                    href={`/order/${order.ref}`}
                    className="mt-4 inline-flex min-h-[48px] items-center rounded-full bg-[var(--accent-caramel)] px-6 text-base font-bold text-white hover:bg-[var(--accent-caramel-hover)]"
                  >
                    View Order Status
                  </Link>
                </section>
              ) : order.status === 'Cancelled' ? (
                <section className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-6 text-center">
                  <span className="inline-flex rounded-full bg-red-200 px-3 py-1 text-sm font-bold text-red-900">
                    Cancelled
                  </span>
                  <p className="mt-2 text-lg font-bold text-red-800">
                    This order has been cancelled.
                  </p>
                  <Link
                    href={`/order/${order.ref}`}
                    className="mt-4 inline-flex min-h-[48px] items-center rounded-full bg-[var(--accent-caramel)] px-6 text-base font-bold text-white hover:bg-[var(--accent-caramel-hover)]"
                  >
                    View Order Status
                  </Link>
                </section>
              ) : expired ? null : (
                <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-6 shadow-[var(--shadow-card)]">
                  {failedNotice && (
                    <p
                      role="alert"
                      className="text-base font-medium text-red-800"
                    >
                      <span className="mr-2 inline-flex rounded-full bg-red-200 px-2.5 py-0.5 text-sm font-bold text-red-900">
                        Failed
                      </span>
                      Simulated payment failed. You can retry with &ldquo;Pay
                      successfully&rdquo; or choose &ldquo;Pay later&rdquo;.
                    </p>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="text-base font-medium text-red-800"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleMockPayment('success')}
                    className="min-h-[48px] w-full rounded-full bg-[var(--accent-caramel)] px-6 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                  >
                    {submitting ? 'Processing...' : 'Pay successfully'}
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleMockPayment('failed')}
                    className="min-h-[48px] w-full rounded-full border-2 border-red-300 bg-white px-6 py-3 text-base font-bold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                  >
                    Simulate failure
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleMockPayment('pending')}
                    className="min-h-[48px] w-full rounded-full border-2 border-[var(--border-warm)] bg-[var(--bg-cream)] px-6 py-3 text-base font-semibold text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                  >
                    Pay later
                  </button>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
