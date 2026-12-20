const RECENT_ORDERS_KEY = 'brew_bite_recent_orders';
const MAX_RECENT_ORDERS = 5;

/**
 * Reads the list of recent order refs from localStorage (SSR-safe).
 */
export function getRecentOrderRefs() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((r) => typeof r === 'string').slice(0, MAX_RECENT_ORDERS)
      : [];
  } catch {
    return [];
  }
}

/**
 * Saves an order ref to localStorage, keeping the most recent 5 unique refs.
 */
export function saveRecentOrderRef(ref) {
  if (typeof window === 'undefined' || typeof ref !== 'string') return;
  try {
    const normalized = ref.trim().toUpperCase();
    if (!normalized) return;
    const existing = getRecentOrderRefs().filter((r) => r !== normalized);
    const updated = [normalized, ...existing].slice(0, MAX_RECENT_ORDERS);
    window.localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}
