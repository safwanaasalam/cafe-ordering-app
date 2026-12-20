'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CAFE_NAME } from '@/lib/siteConfig';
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

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <p className="text-sm text-stone-600">Loading payment details...</p>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-center">
          <h1 className="text-xl font-bold text-stone-900">Order not found</h1>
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

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <header className="mb-6 border-b border-stone-200 pb-4">
        <p className="text-sm font-medium text-amber-700">{CAFE_NAME}</p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">
          Payment for Order #{order.ref}
        </h1>
      </header>

      <div
        role="status"
        className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900"
      >
        TEST MODE: no real payment is taken.
      </div>

      {order.status === 'Placed' &&
        order.paymentStatus !== 'paid' &&
        order.paymentDeadline && (
          <div className="mb-6">
            <PaymentCountdown
              paymentDeadline={order.paymentDeadline}
              onExpire={() => setExpired(true)}
            />
          </div>
        )}

      <section className="mb-6 rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-stone-900">
          Order Summary
        </h2>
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
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold text-stone-900">
            <span>Total</span>
            <span>₹{Number(order.total).toFixed(2)}</span>
          </div>
        </div>
      </section>

      {order.paymentStatus === 'paid' ? (
        <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <p className="text-base font-semibold text-emerald-800">
            Already paid
          </p>
          <Link
            href={`/order/${order.ref}`}
            className="mt-4 inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
          >
            View Order Status
          </Link>
        </section>
      ) : order.status === 'Cancelled' ? (
        <section className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-base font-semibold text-red-700">
            This order has been cancelled.
          </p>
          <Link
            href={`/order/${order.ref}`}
            className="mt-4 inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
          >
            View Order Status
          </Link>
        </section>
      ) : expired ? null : (
        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
          {failedNotice && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Simulated payment failed. You can retry with &ldquo;Pay
              successfully&rdquo; or choose &ldquo;Pay later&rdquo;.
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleMockPayment('success')}
            className="w-full rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
          >
            {submitting ? 'Processing...' : 'Pay successfully'}
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleMockPayment('failed')}
            className="w-full rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
          >
            Simulate failure
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleMockPayment('pending')}
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 transition hover:bg-stone-50 disabled:opacity-50"
          >
            Pay later
          </button>
        </section>
      )}
    </main>
  );
}
