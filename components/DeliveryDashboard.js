'use client';

import { useEffect, useState } from 'react';
import { CAFE_NAME } from '@/lib/siteConfig';
import LogoutButton from '@/components/LogoutButton';

/**
 * Delivery staff dashboard: shows assigned orders, refreshes every 20s,
 * and allows transitioning Ready -> Out for Delivery -> Delivered.
 */
export default function DeliveryDashboard({ staffName }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [orderErrors, setOrderErrors] = useState({});

  async function refreshOrders() {
    const res = await fetch('/api/delivery/orders', { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to load orders');
    }
    setOrders(data.orders ?? []);
  }

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const res = await fetch('/api/delivery/orders', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;

        if (!res.ok) {
          setLoadError(data.error || 'Failed to load assigned orders');
        } else {
          setOrders(data.orders ?? []);
          setLoadError('');
        }
      } catch {
        if (active) {
          setLoadError('Network error while loading orders.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInitial();
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/delivery/orders', { cache: 'no-store' });
        const data = await res.json();
        if (active && res.ok) {
          setOrders(data.orders ?? []);
        }
      } catch {
        // Silent background poll retry on next interval
      }
    }, 20000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  async function handleStatusUpdate(orderId, status) {
    setBusyOrderId(orderId);
    setOrderErrors((prev) => ({ ...prev, [orderId]: '' }));

    try {
      const res = await fetch(`/api/delivery/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (!res.ok) {
        setOrderErrors((prev) => ({
          ...prev,
          [orderId]: data.error || 'Unable to update status',
        }));
        return;
      }

      await refreshOrders();
    } catch {
      setOrderErrors((prev) => ({
        ...prev,
        [orderId]: 'Network error while updating status',
      }));
    } finally {
      setBusyOrderId(null);
    }
  }

  const activeOrders = orders.filter((o) => o.status !== 'Delivered');
  const completedOrders = orders.filter((o) => o.status === 'Delivered');

  function renderOrderCard(order) {
    const isBusy = busyOrderId === order.id;
    const isPaid = order.paymentStatus === 'paid';
    const errMsg = orderErrors[order.id];

    return (
      <article
        key={order.id}
        className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-5 shadow-[var(--shadow-card)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-base font-bold text-[var(--text-espresso)]">
            #{order.ref}
          </span>
          <span className="rounded-full bg-[var(--tint-peach)] px-3 py-1 text-sm font-bold text-[var(--text-espresso)]">
            {order.status}
          </span>
        </div>

        <div className="mt-3 space-y-1.5 text-base text-[var(--text-espresso)]">
          <p className="font-bold">{order.customerName}</p>
          <p>
            <a
              href={`tel:${order.customerPhone}`}
              className="inline-flex min-h-[44px] items-center font-semibold text-[var(--accent-caramel)] underline hover:text-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            >
              {order.customerPhone}
            </a>
          </p>
          {order.deliveryAddress && (
            <p className="text-[var(--text-muted)]">{order.deliveryAddress}</p>
          )}
        </div>

        <ul className="mt-3 space-y-1 border-t border-[var(--border-warm)] pt-3 text-base text-[var(--text-muted)]">
          {order.items.map((item, idx) => (
            <li key={`${item.name}-${idx}`}>
              {item.name} × {item.quantity}
            </li>
          ))}
        </ul>

        <p className="mt-3 text-lg font-bold text-[var(--text-espresso)]">
          Total: ₹{Number(order.total).toFixed(2)}
        </p>

        {!isPaid && order.status !== 'Delivered' && (
          <p className="mt-2 text-sm font-bold text-amber-900">
            Awaiting payment
          </p>
        )}

        {order.status === 'Ready' && (
          <button
            type="button"
            disabled={isBusy || !isPaid}
            onClick={() => handleStatusUpdate(order.id, 'Out for Delivery')}
            className="mt-4 min-h-[48px] w-full rounded-full bg-[var(--accent-caramel)] px-6 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
          >
            {isBusy ? 'Updating...' : 'Start delivery'}
          </button>
        )}

        {order.status === 'Out for Delivery' && (
          <button
            type="button"
            disabled={isBusy || !isPaid}
            onClick={() => handleStatusUpdate(order.id, 'Delivered')}
            className="mt-4 min-h-[48px] w-full rounded-full bg-emerald-700 px-6 py-3 text-base font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-50"
          >
            {isBusy ? 'Updating...' : 'Mark delivered'}
          </button>
        )}

        {errMsg && (
          <p
            role="alert"
            className="mt-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800"
          >
            {errMsg}
          </p>
        )}
      </article>
    );
  }

  return (
    <main className="cafe-operations mx-auto w-full max-w-3xl px-4 py-8">
      <header className="cafe-operations-header mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-warm)] pb-5">
        <div>
          <p className="text-sm font-semibold text-[var(--accent-caramel)]">
            {CAFE_NAME}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[var(--text-espresso)]">
            Delivery area
          </h1>
          <p className="text-base text-[var(--text-muted)]">
            Signed in as {staffName}
          </p>
        </div>
        <LogoutButton />
      </header>

      {loading ? (
        <p className="text-base text-[var(--text-muted)]">
          Loading assigned orders...
        </p>
      ) : loadError ? (
        <p
          role="alert"
          className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-5 text-base text-red-800"
        >
          {loadError}
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-10 text-center shadow-[var(--shadow-card)]">
          <p className="text-base font-medium text-[var(--text-muted)]">
            No deliveries assigned to you right now.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <section className="space-y-4">
            {activeOrders.length === 0 ? (
              <p className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-6 text-center text-base text-[var(--text-muted)]">
                No active deliveries right now.
              </p>
            ) : (
              activeOrders.map(renderOrderCard)
            )}
          </section>

          {completedOrders.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--text-espresso)]">
                Completed
              </h2>
              {completedOrders.map(renderOrderCard)}
            </section>
          )}
        </div>
      )}
    </main>
  );
}
