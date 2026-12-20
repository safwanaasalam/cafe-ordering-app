'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

const CART_STORAGE_KEY = 'brew_bite_cart';
const CART_EVENT = 'brew-bite-cart-change';

const CartContext = createContext(null);

function subscribe(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function getSnapshot() {
  if (typeof window === 'undefined') return '[]';
  try {
    return window.localStorage.getItem(CART_STORAGE_KEY) || '[]';
  } catch {
    return '[]';
  }
}

function getServerSnapshot() {
  return '[]';
}

function writeCart(nextItems) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Provides cart state and actions persisted to localStorage (guarded for SSR).
 */
export function CartProvider({ children }) {
  const rawCart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const items = useMemo(() => {
    try {
      const parsed = JSON.parse(rawCart);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawCart]);

  const add = useCallback(
    (item) => {
      const existing = items.find((i) => i.menuItemId === item.menuItemId);
      const next = existing
        ? items.map((i) =>
            i.menuItemId === item.menuItemId
              ? { ...i, quantity: Math.min(i.quantity + 1, 20) }
              : i
          )
        : [
            ...items,
            {
              menuItemId: item.menuItemId,
              name: item.name,
              price: item.price,
              quantity: 1,
            },
          ];
      writeCart(next);
    },
    [items]
  );

  const increase = useCallback(
    (menuItemId) => {
      writeCart(
        items.map((i) =>
          i.menuItemId === menuItemId
            ? { ...i, quantity: Math.min(i.quantity + 1, 20) }
            : i
        )
      );
    },
    [items]
  );

  const decrease = useCallback(
    (menuItemId) => {
      writeCart(
        items
          .map((i) =>
            i.menuItemId === menuItemId ? { ...i, quantity: i.quantity - 1 } : i
          )
          .filter((i) => i.quantity > 0)
      );
    },
    [items]
  );

  const remove = useCallback(
    (menuItemId) => {
      writeCart(items.filter((i) => i.menuItemId !== menuItemId));
    },
    [items]
  );

  const clear = useCallback(() => {
    writeCart([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      add,
      increase,
      decrease,
      remove,
      clear,
    }),
    [items, totalItems, add, increase, decrease, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Hook to access the cart context.
 */
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
