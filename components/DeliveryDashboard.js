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
        className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm font-bold text-stone-900">
            #{order.ref}
          </span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            {order.status}
          </span>
        </div>

        <div className="mt-2 space-y-1 text-sm text-stone-800">
          <p className="font-medium">{order.customerName}</p>
          <p>
            <a
              href={`tel:${order.customerPhone}`}
              className="font-medium text-amber-800 underline hover:text-amber-900"
            >
              {order.customerPhone}
            </a>
          </p>
          {order.deliveryAddress && (
            <p className="text-stone-700">{order.deliveryAddress}</p>
          )}
        </div>

        <ul className="mt-3 space-y-1 border-t border-stone-100 pt-2 text-sm text-stone-700">
          {order.items.map((item, idx) => (
            <li key={`${item.name}-${idx}`}>
              {item.name} × {item.quantity}
            </li>
          ))}
        </ul>

        <p className="mt-2 text-sm font-semibold text-stone-900">
          Total: ₹{Number(order.total).toFixed(2)}
        </p>

        {!isPaid && order.status !== 'Delivered' && (
          <p className="mt-2 text-xs font-medium text-amber-800">
            Awaiting payment
          </p>
        )}

        {order.status === 'Ready' && (
          <button
            type="button"
            disabled={isBusy || !isPaid}
            onClick={() => handleStatusUpdate(order.id, 'Out for Delivery')}
            className="mt-3 w-full rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
          >
            {isBusy ? 'Updating...' : 'Start delivery'}
          </button>
        )}

        {order.status === 'Out for Delivery' && (
          <button
            type="button"
            disabled={isBusy || !isPaid}
            onClick={() => handleStatusUpdate(order.id, 'Delivered')}
            className="mt-3 w-full rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {isBusy ? 'Updating...' : 'Mark delivered'}
          </button>
        )}

        {errMsg && (
          <p
            role="alert"
            className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700"
          >
            {errMsg}
          </p>
        )}
      </article>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <p className="text-sm font-medium text-amber-700">{CAFE_NAME}</p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">
            Delivery area
          </h1>
          <p className="text-sm text-stone-600">Signed in as {staffName}</p>
        </div>
        <LogoutButton />
      </header>

      {loading ? (
        <p className="text-sm text-stone-600">Loading assigned orders...</p>
      ) : loadError ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {loadError}
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-stone-700">
            No deliveries assigned to you right now.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            {activeOrders.length === 0 ? (
              <p className="rounded-xl border border-stone-200 bg-white p-4 text-center text-sm text-stone-600">
                No active deliveries right now.
              </p>
            ) : (
              activeOrders.map(renderOrderCard)
            )}
          </section>

          {completedOrders.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-stone-800">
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
