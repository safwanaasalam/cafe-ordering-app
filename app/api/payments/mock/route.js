import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { badRequest, errorResponse, serverError } from '@/lib/apiResponse';
import { expireIfUnpaid } from '@/lib/orderExpiry';
import { parseJsonBody } from '@/lib/routeHelpers';

const RESULT_TO_PAYMENT_STATUS = {
  success: 'paid',
  failed: 'failed',
  pending: 'pending',
};

/**
 * Handles POST /api/payments/mock to simulate payment outcomes when ENABLE_MOCK_PAYMENT=true.
 */
export async function POST(request) {
  try {
    if (process.env.ENABLE_MOCK_PAYMENT !== 'true') {
      return errorResponse('Not found', 404);
    }

    const parsed = await parseJsonBody(request);
    if (parsed.errorResponse) {
      return parsed.errorResponse;
    }

    const { ref, result } = parsed.data;
    if (typeof ref !== 'string' || !/^[A-Za-z0-9]{10}$/.test(ref)) {
      return badRequest('Invalid order reference');
    }

    if (
      typeof result !== 'string' ||
      !Object.hasOwn(RESULT_TO_PAYMENT_STATUS, result)
    ) {
      return badRequest('Result must be "success", "failed", or "pending"');
    }

    const normalizedRef = ref.toUpperCase();
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, public_ref, status, payment_status, created_at')
      .eq('public_ref', normalizedRef)
      .maybeSingle();

    if (orderError) {
      throw orderError;
    }
    if (!order) {
      return errorResponse('Order not found', 404);
    }

    const { expired, order: currentOrder } = await expireIfUnpaid(order);
    if (expired) {
      return errorResponse(
        'Payment window expired. Please place a new order',
        409
      );
    }

    if (currentOrder.status === 'Cancelled') {
      return errorResponse('Cancelled orders cannot be paid', 409);
    }

    if (currentOrder.payment_status === 'paid') {
      return errorResponse('Order is already paid', 409);
    }

    const nextPaymentStatus = RESULT_TO_PAYMENT_STATUS[result];
    const { data: updatedOrder, error: updateError } = await supabaseAdmin
      .from('orders')
      .update({ payment_status: nextPaymentStatus })
      .eq('id', currentOrder.id)
      .neq('status', 'Cancelled')
      .neq('payment_status', 'paid')
      .select('id')
      .maybeSingle();

    if (updateError) {
      throw updateError;
    }
    if (!updatedOrder) {
      return errorResponse(
        'Order can no longer be paid (cancelled or already paid)',
        409
      );
    }

    return Response.json({
      ref: currentOrder.public_ref,
      paymentStatus: nextPaymentStatus,
    });
  } catch (error) {
    console.error('POST /api/payments/mock error:', error);
    return serverError();
  }
}
