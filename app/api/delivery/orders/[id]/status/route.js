import { requireRole } from '@/lib/auth';
import {
  isPaymentSatisfiedForAction,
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
 * Handles PATCH /api/delivery/orders/[id]/status for delivery staff to update assigned order status.
 */
export async function PATCH(request, { params }) {
  try {
    const { user, name } = await requireRole(['delivery']);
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
      .select('id, status, assigned_to, payment_status')
      .eq('id', id)
      .maybeSingle();

    if (orderError) {
      throw orderError;
    }
    if (!order) {
      return errorResponse('Order not found', 404);
    }

    if (order.assigned_to !== user.id) {
      return errorResponse('Forbidden: order is not assigned to you', 403);
    }

    if (!isPaymentSatisfiedForAction(order.payment_status, status)) {
      return errorResponse(UNPAID_ORDER_ERROR, 409);
    }

    const isAllowedMove =
      (order.status === 'Ready' && status === 'Out for Delivery') ||
      (order.status === 'Out for Delivery' && status === 'Delivered');

    if (!isAllowedMove) {
      return errorResponse(
        `Delivery staff cannot transition order from "${order.status}" to "${status}"`,
        409
      );
    }

    const { error: rpcError } = await supabaseAdmin.rpc(
      'update_order_status_with_history',
      {
        p_order_id: order.id,
        p_expected_status: order.status,
        p_new_status: status,
        p_changed_by: user.id,
        p_changed_by_label: name,
      }
    );

    if (rpcError) {
      if (
        rpcError.code === 'P0002' ||
        rpcError.message?.includes('Order status conflict')
      ) {
        return errorResponse('Order status has changed. Please refresh.', 409);
      }
      throw rpcError;
    }

    return Response.json({ id: order.id, status });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('PATCH /api/delivery/orders/[id]/status error:', error);
    return serverError();
  }
}
