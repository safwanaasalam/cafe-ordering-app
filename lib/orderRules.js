/**
 * Flat delivery fee applied to delivery orders.
 */
export const DELIVERY_FEE = 40;

/**
 * Number of minutes a customer has to complete payment after placing an order.
 */
export const PAYMENT_WINDOW_MINUTES = 10;

/**
 * Computes the ISO payment deadline timestamp from an order's `createdAt` timestamp.
 */
export function getPaymentDeadline(createdAt) {
  return new Date(
    new Date(createdAt).getTime() + PAYMENT_WINDOW_MINUTES * 60 * 1000
  ).toISOString();
}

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

export const UNPAID_ORDER_ERROR = 'Payment is not completed for this order';

/**
 * Returns true if the order is paid, or if the action is cancelling the order.
 */
export function isPaymentSatisfiedForAction(paymentStatus, targetStatus) {
  if (targetStatus === 'Cancelled') {
    return true;
  }
  return paymentStatus === 'paid';
}
