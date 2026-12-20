import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { badRequest, errorResponse, serverError } from '@/lib/apiResponse';

/**
 * Handles GET /api/orders/[ref] to return safe public order details, items, and status history.
 */
export async function GET(_request, { params }) {
  try {
    const { ref } = await params;

    if (typeof ref !== 'string' || !/^[A-Za-z0-9]{10}$/.test(ref)) {
      return badRequest('Invalid order reference');
    }

    const normalizedRef = ref.toUpperCase();

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select(
        'id, public_ref, status, payment_status, order_type, customer_name, delivery_address, subtotal, delivery_fee, total, created_at'
      )
      .eq('public_ref', normalizedRef)
      .maybeSingle();

    if (orderError) {
      throw orderError;
    }

    if (!order) {
      return errorResponse('Order not found', 404);
    }

    const [
      { data: orderItems, error: itemsError },
      { data: statusHistory, error: historyError },
    ] = await Promise.all([
      supabaseAdmin
        .from('order_items')
        .select('item_name, unit_price, quantity')
        .eq('order_id', order.id),
      supabaseAdmin
        .from('order_status_history')
        .select('status, changed_at')
        .eq('order_id', order.id)
        .order('changed_at', { ascending: true }),
    ]);

    if (itemsError) {
      throw itemsError;
    }
    if (historyError) {
      throw historyError;
    }

    const items = (orderItems ?? []).map((item) => ({
      name: item.item_name,
      unitPrice: Number(item.unit_price),
      quantity: item.quantity,
    }));

    const history = (statusHistory ?? []).map((entry) => ({
      status: entry.status,
      changedAt: entry.changed_at,
    }));

    return Response.json({
      ref: order.public_ref,
      status: order.status,
      paymentStatus: order.payment_status,
      orderType: order.order_type,
      customerName: order.customer_name,
      deliveryAddress: order.delivery_address,
      subtotal: Number(order.subtotal),
      deliveryFee: Number(order.delivery_fee),
      total: Number(order.total),
      createdAt: order.created_at,
      items,
      history,
    });
  } catch (error) {
    console.error('GET /api/orders/[ref] error:', error);
    return serverError();
  }
}
