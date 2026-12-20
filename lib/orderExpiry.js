import 'server-only';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { PAYMENT_WINDOW_MINUTES } from '@/lib/orderRules';

/**
 * Lazily expires an unpaid Placed order if it is older than PAYMENT_WINDOW_MINUTES.
 * Sets status to Cancelled, sets payment_status to failed if it was pending,
 * and records a "System (payment timeout)" history entry.
 */
export async function expireIfUnpaid(order) {
  if (!order || order.status !== 'Placed' || order.payment_status === 'paid') {
    return { expired: false, order };
  }

  const createdAtMs = new Date(order.created_at).getTime();
  const windowMs = PAYMENT_WINDOW_MINUTES * 60 * 1000;
  if (Date.now() - createdAtMs <= windowMs) {
    return { expired: false, order };
  }

  const nextPaymentStatus =
    order.payment_status === 'pending' ? 'failed' : order.payment_status;

  const { error: updateError } = await supabaseAdmin
    .from('orders')
    .update({
      status: 'Cancelled',
      payment_status: nextPaymentStatus,
    })
    .eq('id', order.id)
    .eq('status', 'Placed');

  if (updateError) {
    throw updateError;
  }

  const { error: historyError } = await supabaseAdmin
    .from('order_status_history')
    .insert({
      order_id: order.id,
      status: 'Cancelled',
      changed_by: null,
      changed_by_label: 'System (payment timeout)',
    });

  if (historyError) {
    throw historyError;
  }

  return {
    expired: true,
    order: {
      ...order,
      status: 'Cancelled',
      payment_status: nextPaymentStatus,
    },
  };
}
