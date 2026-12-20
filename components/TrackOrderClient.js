'use client';

import { useState } from 'react';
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
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-6 shadow-[var(--shadow-card)]"
    >
      <div>
        <label
          htmlFor="orderRef"
          className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
        >
          Order Reference
        </label>
        <input
          id="orderRef"
          type="text"
          maxLength={10}
          required
          value={refInput}
          onChange={(e) => setRefInput(e.target.value)}
          placeholder="e.g. A1B2C3D4E5"
          className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 font-mono text-base uppercase text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-base text-red-800"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        className="min-h-[48px] w-full rounded-full bg-[var(--accent-caramel)] px-6 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
      >
        Track Order
      </button>
    </form>
  );
}
