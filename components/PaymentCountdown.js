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
        className="rounded-xl border border-red-200 bg-red-50 p-4 text-center"
      >
        <p className="text-sm font-semibold text-red-700">
          This order has expired
        </p>
        <Link
          href="/menu"
          className="mt-3 inline-block rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
        >
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
      Pay within {formatRemaining(remainingMs)}
    </div>
  );
}
