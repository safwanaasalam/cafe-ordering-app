'use client';

import { useCart } from '@/components/CartProvider';

/**
 * Button to add a menu item to the cart, showing the current quantity if already added.
 */
export default function AddToCartButton({ item }) {
  const { items, add } = useCart();
  const inCart = items.find((i) => i.menuItemId === item.menuItemId);

  return (
    <button
      type="button"
      onClick={() => add(item)}
      className="shrink-0 rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-stone-800 active:scale-[0.98]"
    >
      {inCart ? `Add (${inCart.quantity})` : 'Add'}
    </button>
  );
}
