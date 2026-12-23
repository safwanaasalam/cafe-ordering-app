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

    const { error: rpcError } = await supabaseAdmin.rpc(
      'update_order_status_with_history',
      {
        p_order_id: order.id,
        p_expected_status: order.status,
        p_new_status: status,
        p_changed_by: user.id,
        p_changed_by_label: name,
        p_payment_status: null,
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

    const { data: updatedOrder, error: updatedOrderError } = await supabaseAdmin
      .from('orders')
      .select('payment_status')
      .eq('id', order.id)
      .maybeSingle();

    if (updatedOrderError) {
      throw updatedOrderError;
    }

    return Response.json({
      id: order.id,
      status,
      paymentStatus: updatedOrder?.payment_status ?? order.payment_status,
      historyEntry: {
        status,
        changedAt: new Date().toISOString(),
        staffName: name,
      },
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('PATCH /api/admin/orders/[id]/status error:', error);
    return serverError();
  }
}
