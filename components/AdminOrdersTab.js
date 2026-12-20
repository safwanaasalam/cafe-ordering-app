'use client';

import { useEffect, useState } from 'react';

/**
 * Admin Orders tab: lists orders newest first, polls every 20s, and provides
 * expandable details, valid status transitions, and delivery assignment.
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
    return <p className="text-sm text-stone-600">Loading orders...</p>;
  }

  if (loadError) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {loadError}
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <p className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-600">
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
        className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-stone-900">
                #{order.ref}
              </span>
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium capitalize text-stone-800">
                {order.orderType}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                {order.status}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                  isPaid
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                Payment: {order.paymentStatus}
              </span>
              {awaitingPaymentOnly && order.paymentDeadline && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  Time left: {formatTimeLeft(order.paymentDeadline)}
                </span>
              )}
            </div>

            <p className="text-sm text-stone-800">
              <span className="font-medium">{order.customerName}</span> ·{' '}
              <span>{order.customerPhone}</span>
            </p>

            <p className="text-sm font-semibold text-stone-900">
              Total: ₹{Number(order.total).toFixed(2)}
              {order.assignedToName && (
                <span className="ml-3 font-normal text-stone-600">
                  Assigned: {order.assignedToName}
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleExpand(order.id)}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50"
          >
            {isExpanded ? 'Hide details' : 'Details'}
          </button>
        </div>

        {/* Action buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
          {awaitingPaymentOnly ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleStatusChange(order.id, 'Cancelled')}
              className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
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
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
                  >
                    Accept
                  </button>
                  {!isPaid && (
                    <span className="text-xs font-medium text-amber-800">
                      Awaiting payment
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(order.id, 'Cancelled')}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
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
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
                  >
                    Mark Preparing
                  </button>
                  {!isPaid && (
                    <span className="text-xs font-medium text-amber-800">
                      Awaiting payment
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(order.id, 'Cancelled')}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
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
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
                  >
                    Mark Ready
                  </button>
                  {!isPaid && (
                    <span className="text-xs font-medium text-amber-800">
                      Awaiting payment
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusChange(order.id, 'Cancelled')}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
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
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
                  >
                    Mark Delivered
                  </button>
                  {!isPaid && (
                    <span className="text-xs font-medium text-amber-800">
                      Awaiting payment
                    </span>
                  )}
                </>
              )}

              {order.status === 'Ready' && order.orderType === 'delivery' && (
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor={`assign-${order.id}`}
                    className="text-xs font-medium text-stone-700"
                  >
                    Assign delivery member:
                  </label>
                  <select
                    id={`assign-${order.id}`}
                    disabled={isBusy || !isPaid}
                    value={order.assignedTo || ''}
                    onChange={(e) => handleAssign(order.id, e.target.value)}
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-600 focus:outline-none disabled:opacity-50"
                  >
                    <option value="">Select delivery member</option>
                    {deliveryMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                  {!isPaid && (
                    <span className="text-xs font-medium text-amber-800">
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
            className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700"
          >
            {errorMsg}
          </p>
        )}

        {/* Expandable details */}
        {isExpanded && (
          <div className="mt-4 space-y-3 border-t border-stone-200 pt-3 text-sm text-stone-700">
            {order.orderType === 'delivery' && (
              <div>
                <p className="text-xs font-semibold uppercase text-stone-500">
                  Delivery Address
                </p>
                <p className="mt-0.5">
                  {order.deliveryAddress}
                  {order.deliveryPincode ? ` (${order.deliveryPincode})` : ''}
                </p>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase text-stone-500">
                Items
              </p>
              <ul className="mt-1 space-y-1">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>
                      ₹{(Number(item.unitPrice) * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-stone-500">
                Status History
              </p>
              <ul className="mt-1 space-y-1 text-xs text-stone-600">
                {order.history.map((entry, idx) => (
                  <li key={`${entry.status}-${idx}`}>
                    <span className="font-medium text-stone-800">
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
          <p className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-600">
            No active paid orders yet.
          </p>
        ) : (
          activeOrders.map((order) => renderOrderCard(order))
        )}
      </section>

      {awaitingPaymentOrders.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-stone-800">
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
