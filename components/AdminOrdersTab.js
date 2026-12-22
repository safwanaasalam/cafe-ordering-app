'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Self-contained 1-second countdown badge for unpaid Placed orders so the
 * rest of the orders list never re-renders every second.
 */
function AdminCountdown({ deadlineIso }) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!deadlineIso) return null;
  const remaining = Math.max(0, new Date(deadlineIso).getTime() - nowMs);
  let label = 'Expired';
  if (remaining > 0) {
    const totalSeconds = Math.floor(remaining / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    label = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  return (
    <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-950">
      Time left: {label}
    </span>
  );
}

/**
 * Admin Orders tab: uses server-prefetched data, optimistic single-order updates,
 * duplicate-click guards, and a 20s background poll.
 */
export default function AdminOrdersTab({
  initialOrders,
  initialMembers,
}) {
  const hasInitialData = Array.isArray(initialOrders);
  const [orders, setOrders] = useState(() => initialOrders ?? []);
  const [deliveryMembers, setDeliveryMembers] = useState(
    () => initialMembers ?? []
  );
  const [loading, setLoading] = useState(!hasInitialData);
  const [loadError, setLoadError] = useState('');
  const [expandedIds, setExpandedIds] = useState({});
  const [busyAction, setBusyAction] = useState(null);
  const [orderErrors, setOrderErrors] = useState({});
  const inFlightOrdersRef = useRef(new Set());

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

    if (!hasInitialData) {
      loadInitial();
    }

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
  }, [hasInitialData]);

  function toggleExpand(orderId) {
    setExpandedIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  }

  async function handleStatusChange(orderId, status) {
    if (inFlightOrdersRef.current.has(orderId)) return;
    inFlightOrdersRef.current.add(orderId);
    setBusyAction({ orderId, action: status });
    setOrderErrors((prev) => ({ ...prev, [orderId]: '' }));

    const snapshot = orders;
    // Optimistically update the target order's status (and refund_pending if cancelling a paid order)
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              paymentStatus:
                status === 'Cancelled' && o.paymentStatus === 'paid'
                  ? 'refund_pending'
                  : o.paymentStatus,
            }
          : o
      )
    );

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (!res.ok) {
        setOrders(snapshot);
        setOrderErrors((prev) => ({
          ...prev,
          [orderId]: data.error || 'Unable to update status',
        }));
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: data.status,
                paymentStatus: data.paymentStatus ?? o.paymentStatus,
                history: data.historyEntry
                  ? [...(o.history ?? []), data.historyEntry]
                  : o.history,
              }
            : o
        )
      );
    } catch {
      setOrders(snapshot);
      setOrderErrors((prev) => ({
        ...prev,
        [orderId]: 'Network error while updating status',
      }));
    } finally {
      inFlightOrdersRef.current.delete(orderId);
      setBusyAction(null);
    }
  }

  async function handleRefund(orderId, result) {
    if (inFlightOrdersRef.current.has(orderId)) return;
    inFlightOrdersRef.current.add(orderId);
    setBusyAction({ orderId, action: `refund_${result}` });
    setOrderErrors((prev) => ({ ...prev, [orderId]: '' }));

    const nextPaymentStatus = result === 'success' ? 'refunded' : 'refund_failed';
    const snapshot = orders;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: nextPaymentStatus } : o
      )
    );

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ result }),
      });

      const data = await res.json();
      if (!res.ok) {
        setOrders(snapshot);
        setOrderErrors((prev) => ({
          ...prev,
          [orderId]: data.error || 'Unable to process mock refund',
        }));
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentStatus: data.paymentStatus,
                history: data.historyEntry
                  ? [...(o.history ?? []), data.historyEntry]
                  : o.history,
              }
            : o
        )
      );
    } catch {
      setOrders(snapshot);
      setOrderErrors((prev) => ({
        ...prev,
        [orderId]: 'Network error while processing refund',
      }));
    } finally {
      inFlightOrdersRef.current.delete(orderId);
      setBusyAction(null);
    }
  }

  async function handleAssign(orderId, deliveryUserId) {
    if (!deliveryUserId || inFlightOrdersRef.current.has(orderId)) return;
    inFlightOrdersRef.current.add(orderId);
    setBusyAction({ orderId, action: 'assign' });
    setOrderErrors((prev) => ({ ...prev, [orderId]: '' }));

    const matchedMember = deliveryMembers.find((m) => m.id === deliveryUserId);
    const snapshot = orders;
    // Optimistically update assigned driver on this order
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              assignedTo: deliveryUserId,
              assignedToName: matchedMember?.name ?? o.assignedToName,
            }
          : o
      )
    );

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deliveryUserId }),
      });

      const data = await res.json();
      if (!res.ok) {
        setOrders(snapshot);
        setOrderErrors((prev) => ({
          ...prev,
          [orderId]: data.error || 'Unable to assign delivery member',
        }));
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                assignedTo: data.assignedTo,
                assignedToName: data.assignedToName ?? o.assignedToName,
              }
            : o
        )
      );
    } catch {
      setOrders(snapshot);
      setOrderErrors((prev) => ({
        ...prev,
        [orderId]: 'Network error while assigning delivery member',
      }));
    } finally {
      inFlightOrdersRef.current.delete(orderId);
      setBusyAction(null);
    }
  }

  async function handleRefund(orderId, result) {
    if (inFlightOrdersRef.current.has(orderId)) return;
    inFlightOrdersRef.current.add(orderId);
    setBusyAction({ orderId, action: `refund_${result}` });
    setOrderErrors((prev) => ({ ...prev, [orderId]: '' }));

    const nextPaymentStatus = result === 'success' ? 'refunded' : 'refund_failed';
    const snapshot = orders;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: nextPaymentStatus } : o
      )
    );

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ result }),
      });

      const data = await res.json();
      if (!res.ok) {
        setOrders(snapshot);
        setOrderErrors((prev) => ({
          ...prev,
          [orderId]: data.error || 'Unable to process mock refund',
        }));
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentStatus: data.paymentStatus,
                history: data.historyEntry
                  ? [...(o.history ?? []), data.historyEntry]
                  : o.history,
              }
            : o
        )
      );
    } catch {
      setOrders(snapshot);
      setOrderErrors((prev) => ({
        ...prev,
        [orderId]: 'Network error while processing refund',
      }));
    } finally {
      inFlightOrdersRef.current.delete(orderId);
      setBusyAction(null);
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
    const isBusy = busyAction?.orderId === order.id;
    const activeAction = isBusy ? busyAction.action : null;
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
                className={`rounded-full px-3 py-1 text-sm font-bold ${
                  isPaid || order.paymentStatus === 'refunded'
                    ? 'bg-emerald-100 text-emerald-900'
                    : order.paymentStatus === 'refund_pending' ||
                        order.paymentStatus === 'pending'
                      ? 'bg-amber-100 text-amber-950'
                      : 'bg-red-100 text-red-900'
                }`}
              >
                Payment:{' '}
                {order.paymentStatus === 'refund_pending'
                  ? 'Refund Pending'
                  : order.paymentStatus === 'refund_failed'
                    ? 'Refund Failed'
                    : order.paymentStatus === 'refunded'
                      ? 'Refunded'
                      : order.paymentStatus === 'paid'
                        ? 'Paid'
                        : order.paymentStatus === 'failed'
                          ? 'Failed'
                          : 'Pending'}
              </span>
              {awaitingPaymentOnly && order.paymentDeadline && (
                <AdminCountdown deadlineIso={order.paymentDeadline} />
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
              {activeAction === 'Cancelled' ? 'Cancelling...' : 'Cancel'}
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
                    {activeAction === 'Accepted' ? 'Accepting...' : 'Accept'}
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
                    {activeAction === 'Cancelled' ? 'Rejecting...' : 'Reject'}
                  </button>
                  {order.status === 'Cancelled' &&
                (order.paymentStatus === 'refund_pending' ||
                  order.paymentStatus === 'refund_failed') && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'success')}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                    >
                      {activeAction === 'refund_success'
                        ? 'Refunding...'
                        : 'Process Mock Refund'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'failed')}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                    >
                      {activeAction === 'refund_failed'
                        ? 'Simulating...'
                        : 'Simulate Refund Failure'}
                    </button>
                    {order.paymentStatus === 'refund_failed' && (
                      <span className="text-sm font-bold text-red-800">
                        Last refund attempt failed — retry required
                      </span>
                    )}
                  </div>
                )}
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
                    {activeAction === 'Preparing'
                      ? 'Updating...'
                      : 'Mark Preparing'}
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
                    {activeAction === 'Cancelled' ? 'Cancelling...' : 'Cancel'}
                  </button>
                  {order.status === 'Cancelled' &&
                (order.paymentStatus === 'refund_pending' ||
                  order.paymentStatus === 'refund_failed') && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'success')}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                    >
                      {activeAction === 'refund_success'
                        ? 'Refunding...'
                        : 'Process Mock Refund'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'failed')}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                    >
                      {activeAction === 'refund_failed'
                        ? 'Simulating...'
                        : 'Simulate Refund Failure'}
                    </button>
                    {order.paymentStatus === 'refund_failed' && (
                      <span className="text-sm font-bold text-red-800">
                        Last refund attempt failed — retry required
                      </span>
                    )}
                  </div>
                )}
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
                    {activeAction === 'Ready' ? 'Updating...' : 'Mark Ready'}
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
                    {activeAction === 'Cancelled' ? 'Cancelling...' : 'Cancel'}
                  </button>
                  {order.status === 'Cancelled' &&
                (order.paymentStatus === 'refund_pending' ||
                  order.paymentStatus === 'refund_failed') && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'success')}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                    >
                      {activeAction === 'refund_success'
                        ? 'Refunding...'
                        : 'Process Mock Refund'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'failed')}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                    >
                      {activeAction === 'refund_failed'
                        ? 'Simulating...'
                        : 'Simulate Refund Failure'}
                    </button>
                    {order.paymentStatus === 'refund_failed' && (
                      <span className="text-sm font-bold text-red-800">
                        Last refund attempt failed — retry required
                      </span>
                    )}
                  </div>
                )}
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
                    {activeAction === 'Delivered'
                      ? 'Updating...'
                      : 'Mark Delivered'}
                  </button>
                  {!isPaid && (
                    <span className="text-sm font-bold text-amber-900">
                      Awaiting payment
                    </span>
                  )}
                  {order.status === 'Cancelled' &&
                (order.paymentStatus === 'refund_pending' ||
                  order.paymentStatus === 'refund_failed') && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'success')}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                    >
                      {activeAction === 'refund_success'
                        ? 'Refunding...'
                        : 'Process Mock Refund'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'failed')}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                    >
                      {activeAction === 'refund_failed'
                        ? 'Simulating...'
                        : 'Simulate Refund Failure'}
                    </button>
                    {order.paymentStatus === 'refund_failed' && (
                      <span className="text-sm font-bold text-red-800">
                        Last refund attempt failed — retry required
                      </span>
                    )}
                  </div>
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
                  {activeAction === 'assign' && (
                    <span className="text-sm font-medium text-[var(--text-muted)]">
                      Assigning...
                    </span>
                  )}
                  {!isPaid && (
                    <span className="text-sm font-bold text-amber-900">
                      Awaiting payment
                    </span>
                  )}
                </div>
              )}
              {order.status === 'Cancelled' &&
                (order.paymentStatus === 'refund_pending' ||
                  order.paymentStatus === 'refund_failed') && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'success')}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                    >
                      {activeAction === 'refund_success'
                        ? 'Refunding...'
                        : 'Process Mock Refund'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRefund(order.id, 'failed')}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                    >
                      {activeAction === 'refund_failed'
                        ? 'Simulating...'
                        : 'Simulate Refund Failure'}
                    </button>
                    {order.paymentStatus === 'refund_failed' && (
                      <span className="text-sm font-bold text-red-800">
                        Last refund attempt failed — retry required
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
