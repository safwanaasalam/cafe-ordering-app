import { requireRole } from '@/lib/auth';
import {
  isPaymentSatisfiedForAction,
  UNPAID_ORDER_ERROR,
} from '@/lib/orderRules';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { badRequest, errorResponse, serverError } from '@/lib/apiResponse';
import {
  handleAuthError,
  isValidUuid,
  parseJsonBody,
} from '@/lib/routeHelpers';

/**
 * Handles PATCH /api/admin/orders/[id]/assign to assign a delivery order to a delivery member.
 */
export async function PATCH(request, { params }) {
  try {
    await requireRole(['admin']);
    const { id } = await params;

    if (!isValidUuid(id)) {
      return badRequest('Invalid order id');
    }

    const parsed = await parseJsonBody(request);
    if (parsed.errorResponse) {
      return parsed.errorResponse;
    }

    const { deliveryUserId } = parsed.data;
    if (!isValidUuid(deliveryUserId)) {
      return badRequest('Invalid deliveryUserId');
    }

    const [
      { data: order, error: orderError },
      { data: deliveryProfile, error: profileError },
    ] = await Promise.all([
      supabaseAdmin
        .from('orders')
        .select('id, order_type, status, payment_status')
        .eq('id', id)
        .maybeSingle(),
      supabaseAdmin
        .from('profiles')
        .select('id, name')
        .eq('id', deliveryUserId)
        .eq('role', 'delivery')
        .maybeSingle(),
    ]);

    if (orderError) {
      throw orderError;
    }
    if (!order) {
      return errorResponse('Order not found', 404);
    }

    if (order.order_type !== 'delivery') {
      return badRequest('Only delivery orders can be assigned');
    }

    if (order.status === 'Cancelled' || order.status === 'Delivered') {
      return errorResponse(
        'Cancelled and Delivered orders cannot be reassigned',
        409
      );
    }

    if (!isPaymentSatisfiedForAction(order.payment_status)) {
      return errorResponse(UNPAID_ORDER_ERROR, 409);
    }

    if (profileError) {
      throw profileError;
    }
    if (!deliveryProfile) {
      return badRequest('Delivery member not found');
    }

    const { error: updateError } = await supabaseAdmin
      .from('orders')
      .update({ assigned_to: deliveryUserId })
      .eq('id', order.id);

    if (updateError) {
      throw updateError;
    }

    return Response.json({
      id: order.id,
      assignedTo: deliveryUserId,
      assignedToName: deliveryProfile.name,
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('PATCH /api/admin/orders/[id]/assign error:', error);
    return serverError();
  }
}
