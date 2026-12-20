/**
 * Flat delivery fee applied to delivery orders.
 */
export const DELIVERY_FEE = 40;

/**
 * Allowed status transitions for orders, keyed by current status.
 */
export const TRANSITIONS = {
  Placed: ['Accepted', 'Cancelled'],
  Accepted: ['Preparing', 'Cancelled'],
  Preparing: ['Ready', 'Cancelled'],
  Ready: ['Out for Delivery', 'Delivered'],
  'Out for Delivery': ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

/**
 * Checks whether transitioning an order from `from` status to `to` status is permitted.
 */
export function isValidTransition(from, to) {
  const allowed = TRANSITIONS[from];
  return Array.isArray(allowed) && allowed.includes(to);
}
