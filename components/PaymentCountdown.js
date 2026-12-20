'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

/**
 * Formats remaining milliseconds as MM:SS.
 */
function formatRemaining(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Displays a live countdown until `paymentDeadline`, or an expiration notice at zero.
 */
export default function PaymentCountdown({ paymentDeadline, onExpire }) {
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, new Date(paymentDeadline).getTime() - Date.now())
  );

  useEffect(() => {
    const deadlineMs = new Date(paymentDeadline).getTime();
    let expiredNotified = false;

    function tick() {
      const next = Math.max(0, deadlineMs - Date.now());
      setRemainingMs(next);
      if (next === 0 && !expiredNotified) {
        expiredNotified = true;
        onExpire?.();
      }
    }

    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [paymentDeadline, onExpire]);

  if (remainingMs <= 0) {
    return (
      <div
        role="alert"
        className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-5 text-center"
      >
        <span className="inline-flex rounded-full bg-red-200 px-3 py-1 text-sm font-bold text-red-900">
          Expired
        </span>
        <p className="mt-2 text-base font-bold text-red-900">
          This order has expired
        </p>
        <Link
          href="/menu"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-6 text-base font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
        >
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-[var(--tint-sand)] px-4 py-3.5 text-base font-bold text-[var(--text-espresso)]">
      <span>Pay within {formatRemaining(remainingMs)}</span>
      <span className="rounded-full bg-amber-200 px-3 py-0.5 text-sm font-bold text-amber-950">
        Pending
      </span>
    </div>
  );
}
