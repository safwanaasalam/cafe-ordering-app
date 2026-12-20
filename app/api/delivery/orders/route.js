import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { serverError } from '@/lib/apiResponse';
import { handleAuthError } from '@/lib/routeHelpers';

const DELIVERY_VISIBLE_STATUSES = ['Ready', 'Out for Delivery', 'Delivered'];

/**
 * Handles GET /api/delivery/orders to list orders assigned to the logged-in delivery user.
 */
export async function GET() {
  try {
    const { user } = await requireRole(['delivery']);

    const { data: orders, error } = await supabaseAdmin
      .from('orders')
      .select(
        'id, public_ref, customer_name, customer_phone, delivery_address, total, status, payment_status, order_items(item_name, quantity)'
      )
      .eq('assigned_to', user.id)
      .eq('payment_status', 'paid')
      .in('status', DELIVERY_VISIBLE_STATUSES)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    const formattedOrders = (orders ?? []).map((order) => ({
      id: order.id,
      ref: order.public_ref,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      deliveryAddress: order.delivery_address,
      items: (order.order_items ?? []).map((item) => ({
        name: item.item_name,
        quantity: item.quantity,
      })),
      total: Number(order.total),
      status: order.status,
      paymentStatus: order.payment_status,
    }));

    return Response.json({ orders: formattedOrders });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('GET /api/delivery/orders error:', error);
    return serverError();
  }
}
