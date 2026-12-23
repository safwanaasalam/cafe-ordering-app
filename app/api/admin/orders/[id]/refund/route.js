import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { badRequest, errorResponse, serverError } from '@/lib/apiResponse';
import {
  handleAuthError,
  isValidUuid,
  parseJsonBody,
} from '@/lib/routeHelpers';

const REFUND_RESULT_TO_STATUS = {
  success: 'refunded',
  failed: 'refund_failed',
};

/**
 * Handles POST /api/admin/orders/[id]/refund to process or simulate failure for a mock refund
 * on a cancelled paid order (refund_pending or refund_failed).
 */
export async function POST(request, { params }) {
  try {
    if (process.env.ENABLE_MOCK_PAYMENT !== 'true') {
      return errorResponse('Not found', 404);
    }

    const { user, name } = await requireRole(['admin']);
    const { id } = await params;

    if (!isValidUuid(id)) {
      return badRequest('Invalid order id');
    }

    const parsed = await parseJsonBody(request);
    if (parsed.errorResponse) {
      return parsed.errorResponse;
    }

    const result = parsed.data.result ?? 'success';
    if (
      typeof result !== 'string' ||
      !Object.hasOwn(REFUND_RESULT_TO_STATUS, result)
    ) {
      return badRequest('Result must be "success" or "failed"');
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, status, payment_status')
      .eq('id', id)
      .maybeSingle();

    if (orderError) {
      throw orderError;
    }
    if (!order) {
      return errorResponse('Order not found', 404);
    }

    if (order.status !== 'Cancelled') {
      return errorResponse('Only cancelled orders can be refunded', 409);
    }

    if (order.payment_status === 'refunded') {
      return errorResponse('Order has already been refunded', 409);
    }

    if (
      order.payment_status !== 'refund_pending' &&
      order.payment_status !== 'refund_failed'
    ) {
      return errorResponse(
        'Order does not have a refundable payment status',
        409
      );
    }

    const nextPaymentStatus = REFUND_RESULT_TO_STATUS[result];
    const { data: updatedOrder, error: updateError } = await supabaseAdmin
      .from('orders')
      .update({ payment_status: nextPaymentStatus })
      .eq('id', order.id)
      .in('payment_status', ['refund_pending', 'refund_failed'])
      .select('id')
      .maybeSingle();

    if (updateError) {
      throw updateError;
    }
    if (!updatedOrder) {
      return errorResponse('Order refund state has changed. Please refresh.', 409);
    }

    const historyLabel =
      result === 'success'
        ? `${name} (mock refund succeeded)`
        : `${name} (mock refund failed)`;

    const { error: historyError } = await supabaseAdmin
      .from('order_status_history')
      .insert({
        order_id: order.id,
        status: 'Cancelled',
        changed_by: user.id,
        changed_by_label: historyLabel,
      });

    if (historyError) {
      throw historyError;
    }

    return Response.json({
      id: order.id,
      paymentStatus: nextPaymentStatus,
      historyEntry: {
        status: 'Cancelled',
        changedAt: new Date().toISOString(),
        staffName: historyLabel,
      },
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('POST /api/admin/orders/[id]/refund error:', error);
    return serverError();
  }
}
