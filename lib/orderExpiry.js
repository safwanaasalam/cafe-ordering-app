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

  const { error: rpcError } = await supabaseAdmin.rpc(
    'update_order_status_with_history',
    {
      p_order_id: order.id,
      p_expected_status: 'Placed',
      p_new_status: 'Cancelled',
      p_changed_by: null,
      p_changed_by_label: 'System (payment timeout)',
      p_payment_status: nextPaymentStatus,
    }
  );

  if (rpcError) {
    if (
      rpcError.code === 'P0002' ||
      rpcError.message?.includes('Order status conflict')
    ) {
      return { expired: false, order };
    }
    throw rpcError;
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
