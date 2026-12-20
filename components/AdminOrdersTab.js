'use client';

import { useEffect, useState } from 'react';

/**
 * Admin Orders tab: lists active orders first and unpaid Placed orders under
 * "Awaiting payment", polling every 20s with expandable details and status actions.
 */
export default function AdminOrdersTab() {
  const [orders, setOrders] = useState([]);
  const [deliveryMembers, setDeliveryMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [expandedIds, setExpandedIds] = useState({});
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [orderErrors, setOrderErrors] = useState({});
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  function formatTimeLeft(deadlineIso) {
    if (!deadlineIso) return '00:00';
    const remaining = Math.max(0, new Date(deadlineIso).getTime() - nowMs);
    if (remaining === 0) return 'Expired';
    const totalSeconds = Math.floor(remaining / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  async function refreshOrders() {
    const res = await fetch('/api/admin/orders', { cache: 'no-store' });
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
        const [ordersRes, membersRes] = await Promise.all([
          fetch('/api/admin/orders', { cache: 'no-store' }),
          fetch('/api/admin/delivery-members', { cache: 'no-store' }),
        ]);

        const [ordersData, membersData] = await Promise.all([
          ordersRes.json(),
          membersRes.json(),
        ]);

        if (!active) return;

        if (!ordersRes.ok) {
          setLoadError(ordersData.error || 'Failed to load orders');
        } else {
          setOrders(ordersData.orders ?? []);
          setLoadError('');
        }

        if (membersRes.ok) {
          setDeliveryMembers(membersData.members ?? []);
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
        const res = await fetch('/api/admin/orders', { cache: 'no-store' });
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

  function toggleExpand(orderId) {
    setExpandedIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  }

  async function handleStatusChange(orderId, status) {
    setBusyOrderId(orderId);
    setOrderErrors((prev) => ({ ...prev, [orderId]: '' }));

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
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

  async function handleAssign(orderId, deliveryUserId) {
    if (!deliveryUserId) return;
    setBusyOrderId(orderId);
    setOrderErrors((prev) => ({ ...prev, [orderId]: '' }));

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deliveryUserId }),
      });

      const data = await res.json();
      if (!res.ok) {
        setOrderErrors((prev) => ({
          ...prev,
          [orderId]: data.error || 'Unable to assign delivery member',
        }));
        return;
      }

      await refreshOrders();
    } catch {
      setOrderErrors((prev) => ({
        ...prev,
        [orderId]: 'Network error while assigning delivery member',
      }));
    } finally {
      setBusyOrderId(null);
    }
  }

  if (loading) {
    return (
      <p className="text-base text-[var(--text-muted)]">Loading orders...</p>
    );
  }

  if (loadError) {
    return (
      <p
        role="alert"
        className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-5 text-base text-red-800"
      >
        {loadError}
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <p className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-8 text-center text-base text-[var(--text-muted)]">
        No orders yet.
      </p>
    );
  }

  const awaitingPaymentOrders = orders.filter(
    (o) => o.status === 'Placed' && o.paymentStatus !== 'paid'
  );
  const activeOrders = orders.filter(
    (o) => !(o.status === 'Placed' && o.paymentStatus !== 'paid')
  );

  function renderOrderCard(order, { awaitingPaymentOnly = false } = {}) {
    const isExpanded = Boolean(expandedIds[order.id]);
    const isBusy = busyOrderId === order.id;
    const isPaid = order.paymentStatus === 'paid';
    const errorMsg = orderErrors[order.id];

    return (
      <article
        key={order.id}
        className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-5 shadow-[var(--shadow-card)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-base font-bold text-[var(--text-espresso)]">
                #{order.ref}
              </span>
              <span className="rounded-full bg-[var(--tint-sand)] px-3 py-1 text-sm font-medium capitalize text-[var(--text-espresso)]">
                {order.orderType}
              </span>
              <span className="rounded-full bg-[var(--tint-peach)] px-3 py-1 text-sm font-bold text-[var(--text-espresso)]">
                {order.status}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${
                  isPaid
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-red-100 text-red-900'
                }`}
              >
                Payment: {order.paymentStatus}
              </span>
              {awaitingPaymentOnly && order.paymentDeadline && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-950">
                  Time left: {formatTimeLeft(order.paymentDeadline)}
                </span>
              )}
            </div>

            <p className="text-base text-[var(--text-espresso)]">
              <span className="font-bold">{order.customerName}</span> ·{' '}
              <span>{order.customerPhone}</span>
            </p>

            <p className="text-base font-bold text-[var(--text-espresso)]">
              Total: ₹{Number(order.total).toFixed(2)}
              {order.assignedToName && (
                <span className="ml-3 font-normal text-[var(--text-muted)]">
                  Assigned: {order.assignedToName}
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleExpand(order.id)}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-semibold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
          >
            {isExpanded ? 'Hide details' : 'Details'}
          </button>
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-warm)] pt-4">
          {awaitingPaymentOnly ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleStatusChange(order.id, 'Cancelled')}
              className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
            >
              Cancel
            </button>
          ) : (
            <>
              {order.status === 'Placed' && (
                <>
                  <button
                    type="button"
                    disabled={isBusy || !isPaid}
                    onClick={() => handleStatusChange(order.id, 'Accepted')}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                  >
                    Accept
                  </button>
                  {!isPaid && (
                    <span className="text-sm font-bold text-amber-900">
                      Awaiting payment
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(order.id, 'Cancelled')}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </>
              )}

              {order.status === 'Accepted' && (
                <>
                  <button
                    type="button"
                    disabled={isBusy || !isPaid}
                    onClick={() => handleStatusChange(order.id, 'Preparing')}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                  >
                    Mark Preparing
                  </button>
                  {!isPaid && (
                    <span className="text-sm font-bold text-amber-900">
                      Awaiting payment
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(order.id, 'Cancelled')}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </>
              )}

              {order.status === 'Preparing' && (
                <>
                  <button
                    type="button"
                    disabled={isBusy || !isPaid}
                    onClick={() => handleStatusChange(order.id, 'Ready')}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                  >
                    Mark Ready
                  </button>
                  {!isPaid && (
                    <span className="text-sm font-bold text-amber-900">
                      Awaiting payment
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(order.id, 'Cancelled')}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </>
              )}

              {order.status === 'Ready' && order.orderType === 'pickup' && (
                <>
                  <button
                    type="button"
                    disabled={isBusy || !isPaid}
                    onClick={() => handleStatusChange(order.id, 'Delivered')}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                  >
                    Mark Delivered
                  </button>
                  {!isPaid && (
                    <span className="text-sm font-bold text-amber-900">
                      Awaiting payment
                    </span>
                  )}
                </>
              )}

              {order.status === 'Ready' && order.orderType === 'delivery' && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <label
                    htmlFor={`assign-${order.id}`}
                    className="text-sm font-semibold text-[var(--text-espresso)]"
                  >
                    Assign delivery member:
                  </label>
                  <select
                    id={`assign-${order.id}`}
                    disabled={isBusy || !isPaid}
                    value={order.assignedTo || ''}
                    onChange={(e) => handleAssign(order.id, e.target.value)}
                    className="min-h-[44px] rounded-full border border-[var(--border-warm)] bg-white px-4 py-2 text-sm font-medium text-[var(--text-espresso)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                  >
                    <option value="">Select delivery member</option>
                    {deliveryMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                  {!isPaid && (
                    <span className="text-sm font-bold text-amber-900">
                      Awaiting payment
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="mt-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800"
          >
            {errorMsg}
          </p>
        )}

        {/* Expandable details */}
        {isExpanded && (
          <div className="mt-4 space-y-4 border-t border-[var(--border-warm)] pt-4 text-base text-[var(--text-muted)]">
            {order.orderType === 'delivery' && (
              <div>
                <p className="text-sm font-bold text-[var(--text-espresso)]">
                  Delivery Address
                </p>
                <p className="mt-0.5">
                  {order.deliveryAddress}
                  {order.deliveryPincode ? ` (${order.deliveryPincode})` : ''}
                </p>
              </div>
            )}

            <div>
              <p className="text-sm font-bold text-[var(--text-espresso)]">
                Items
              </p>
              <ul className="mt-1 space-y-1">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium text-[var(--text-espresso)]">
                      ₹{(Number(item.unitPrice) * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-sm font-bold text-[var(--text-espresso)]">
                Status History
              </p>
              <ul className="mt-1 space-y-1 text-sm text-[var(--text-muted)]">
                {order.history.map((entry, idx) => (
                  <li key={`${entry.status}-${idx}`}>
                    <span className="font-semibold text-[var(--text-espresso)]">
                      {entry.status}
                    </span>{' '}
                    · {new Date(entry.changedAt).toLocaleString()}
                    {entry.staffName ? ` · by ${entry.staffName}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        {activeOrders.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-8 text-center text-base text-[var(--text-muted)]">
            No active paid orders yet.
          </p>
        ) : (
          activeOrders.map((order) => renderOrderCard(order))
        )}
      </section>

      {awaitingPaymentOrders.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-[var(--text-espresso)]">
            Awaiting payment
          </h2>
          {awaitingPaymentOrders.map((order) =>
            renderOrderCard(order, { awaitingPaymentOnly: true })
          )}
        </section>
      )}
    </div>
  );
}
