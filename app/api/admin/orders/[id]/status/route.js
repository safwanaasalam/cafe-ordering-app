import { requireRole } from '@/lib/auth';
import {
  isPaymentSatisfiedForAction,
  isValidTransition,
  UNPAID_ORDER_ERROR,
} from '@/lib/orderRules';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { badRequest, errorResponse, serverError } from '@/lib/apiResponse';
import {
  handleAuthError,
  isKnownStatus,
  isValidUuid,
  parseJsonBody,
} from '@/lib/routeHelpers';

/**
 * Handles PATCH /api/admin/orders/[id]/status to advance or cancel an order.
 */
export async function PATCH(request, { params }) {
  try {
    const { user, name } = await requireRole(['admin']);
    const { id } = await params;

    if (!isValidUuid(id)) {
      return badRequest('Invalid order id');
    }

    const parsed = await parseJsonBody(request);
    if (parsed.errorResponse) {
      return parsed.errorResponse;
    }

    const { status } = parsed.data;
    if (!isKnownStatus(status)) {
      return badRequest('Invalid order status');
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, status, order_type, payment_status')
      .eq('id', id)
      .maybeSingle();

    if (orderError) {
      throw orderError;
    }
    if (!order) {
      return errorResponse('Order not found', 404);
    }

    if (!isValidTransition(order.status, status)) {
      return errorResponse(
        `Cannot transition order from "${order.status}" to "${status}"`,
        409
      );
    }

    if (!isPaymentSatisfiedForAction(order.payment_status, status)) {
      return errorResponse(UNPAID_ORDER_ERROR, 409);
    }

    if (status === 'Out for Delivery' && order.order_type !== 'delivery') {
      return errorResponse(
        '"Out for Delivery" is only allowed for delivery orders',
        409
      );
    }

    if (
      order.order_type === 'delivery' &&
      order.status === 'Ready' &&
      status === 'Delivered'
    ) {
      return errorResponse(
        'Delivery orders must pass through "Out for Delivery" before "Delivered"',
        409
      );
    }

    const { error: updateError } = await supabaseAdmin
      .from('orders')
      .update({ status })
      .eq('id', order.id);

    if (updateError) {
      throw updateError;
    }

    const { error: historyError } = await supabaseAdmin
      .from('order_status_history')
      .insert({
        order_id: order.id,
        status,
        changed_by: user.id,
        changed_by_label: name,
      });

    if (historyError) {
      throw historyError;
    }

    return Response.json({ id: order.id, status });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('PATCH /api/admin/orders/[id]/status error:', error);
    return serverError();
  }
}
