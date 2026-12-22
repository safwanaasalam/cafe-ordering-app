'use client';

import Link from 'next/link';
import { useCart } from '@/components/CartProvider';

/**
 * Floating pill cart bar hidden when empty; shows item count, subtotal, and link to /cart.
 */
export default function FloatingCartButton() {
  const { items, totalItems } = useCart();

  if (totalItems === 0) {
    return null;
  }

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  return (
    <Link
      href="/cart"
      className="fixed bottom-5 right-5 z-20 inline-flex min-h-[48px] items-center gap-3 rounded-full bg-[var(--footer-bg)] px-5 py-3 text-base font-semibold text-white shadow-[var(--shadow-float)] transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
    >
      <span>
        {totalItems} {totalItems === 1 ? 'item' : 'items'} · ₹
        {subtotal.toFixed(0)}
      </span>
      <span className="rounded-full bg-[var(--accent-caramel)] px-3 py-1 text-sm font-bold text-white">
        View cart
      </span>
    </Link>
  );
}
