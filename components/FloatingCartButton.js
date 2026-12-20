'use client';

import Link from 'next/link';
import { useCart } from '@/components/CartProvider';

/**
 * Floating action button linking to /cart with the current item count.
 */
export default function FloatingCartButton() {
  const { totalItems } = useCart();

  return (
    <Link
      href="/cart"
      className="fixed bottom-5 right-5 z-20 flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-stone-800"
    >
      <span>Cart</span>
      <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-amber-400 px-1.5 py-0.5 text-xs font-bold text-stone-950">
        {totalItems}
      </span>
    </Link>
  );
}
