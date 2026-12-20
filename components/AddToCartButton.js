'use client';

import { useCart } from '@/components/CartProvider';

/**
 * Round caramel + button that transforms into a compact − 1 + stepper in the same spot.
 */
export default function AddToCartButton({ item }) {
  const { items, add, increase, decrease } = useCart();
  const inCart = items.find((i) => i.menuItemId === item.menuItemId);

  if (inCart) {
    return (
      <div className="inline-flex items-center gap-1 rounded-full bg-white/95 p-1 shadow-md backdrop-blur-xs">
        <button
          type="button"
          aria-label={`Decrease ${item.name}`}
          onClick={() => decrease(item.menuItemId)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--tint-sand)] text-lg font-bold text-[var(--text-espresso)] transition hover:bg-[var(--border-warm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
        >
          −
        </button>
        <span className="min-w-6 text-center text-base font-bold text-[var(--text-espresso)]">
          {inCart.quantity}
        </span>
        <button
          type="button"
          aria-label={`Increase ${item.name}`}
          onClick={() => increase(item.menuItemId)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-caramel)] text-lg font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
        >
          +
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Add ${item.name}`}
      onClick={() => add(item)}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-caramel)] text-2xl font-bold leading-none text-white shadow-md transition hover:bg-[var(--accent-caramel-hover)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
    >
      +
    </button>
  );
}
