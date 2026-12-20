'use client';

import { useCart } from '@/components/CartProvider';

/**
 * Round Add button that transforms into a − 1 + stepper once the item is in the cart.
 */
export default function AddToCartButton({ item }) {
  const { items, add, increase, decrease } = useCart();
  const inCart = items.find((i) => i.menuItemId === item.menuItemId);

  if (inCart) {
    return (
      <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white p-1 shadow-xs">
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
      onClick={() => add(item)}
      className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--accent-caramel)] px-5 py-2.5 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
    >
      Add
    </button>
  );
}
