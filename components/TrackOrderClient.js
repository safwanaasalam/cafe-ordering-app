'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

/**
 * Interactive form allowing customers to enter a 10-character order reference.
 */
export default function TrackOrderClient() {
  const router = useRouter();
  const [refInput, setRefInput] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const normalized = refInput.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(normalized)) {
      setError('Order reference must be exactly 10 letters or digits.');
      return;
    }

    router.push(`/order/${normalized}`);
  }

  return (
    <form onSubmit={handleSubmit} className="cafe-track-form max-w-xl space-y-4">
      <div>
        <label
          htmlFor="orderRef"
          className="mb-2 block text-base font-semibold text-[var(--text-espresso)]"
        >
          Order Reference
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="orderRef"
            type="text"
            maxLength={10}
            required
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            placeholder="e.g. A1B2C3D4E5"
            className="min-h-[48px] min-w-0 flex-1 rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-3 font-mono text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
          />
          <button
            type="submit"
            className="min-h-[48px] shrink-0 rounded-full bg-[var(--accent-caramel)] px-7 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
          >
            Track Order
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-base text-red-800"
        >
          {error}
        </p>
      )}

      <p className="text-base text-[var(--text-muted)]">
        Your reference was shown right after checkout. You can also find recent
        orders on the{' '}
        <Link
          href="/menu"
          className="font-semibold text-[var(--accent-caramel)] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
        >
          menu page
        </Link>
        .
      </p>
    </form>
  );
}
