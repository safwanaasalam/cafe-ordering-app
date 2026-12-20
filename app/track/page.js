'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CAFE_NAME } from '@/lib/siteConfig';

/**
 * Page where customers can enter a 10-character order reference to track their order.
 */
export default function TrackOrderPage() {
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
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <header className="mb-6 flex items-center justify-between border-b border-stone-200 pb-4">
        <div>
          <p className="text-sm font-medium text-amber-700">{CAFE_NAME}</p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">
            Track Order
          </h1>
        </div>
        <Link
          href="/menu"
          className="text-sm font-medium text-stone-700 underline hover:text-stone-900"
        >
          Back to Menu
        </Link>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
      >
        <div>
          <label
            htmlFor="orderRef"
            className="mb-1 block text-sm font-medium text-stone-800"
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
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-sm uppercase text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
        >
          Track Order
        </button>
      </form>
    </main>
  );
}
