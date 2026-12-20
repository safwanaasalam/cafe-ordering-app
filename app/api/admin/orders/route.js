import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { serverError } from '@/lib/apiResponse';
import { expireIfUnpaid } from '@/lib/orderExpiry';
import { getPaymentDeadline } from '@/lib/orderRules';
import { handleAuthError } from '@/lib/routeHelpers';

/**
 * Handles GET /api/admin/orders to list all orders with items, history, and assigned driver name.
 */
export async function GET() {
  try {
    await requireRole(['admin']);

    let { data: orders, error: ordersError } = await supabaseAdmin
      .from('orders')
      .select(
        'id, public_ref, customer_name, customer_phone, order_type, delivery_address, delivery_pincode, subtotal, delivery_fee, total, status, payment_status, assigned_to, created_at, order_items(id, menu_item_id, item_name, unit_price, quantity), order_status_history(status, changed_at, changed_by_label)'
      )
      .order('created_at', { ascending: false });

    if (ordersError) {
      throw ordersError;
    }

    // Lazily expire any unpaid Placed orders past the payment window
    const unpaidPlaced = (orders ?? []).filter(
      (o) => o.status === 'Placed' && o.payment_status !== 'paid'
    );
    if (unpaidPlaced.length > 0) {
      const results = await Promise.all(unpaidPlaced.map(expireIfUnpaid));
      if (results.some((r) => r.expired)) {
        const refreshed = await supabaseAdmin
          .from('orders')
          .select(
            'id, public_ref, customer_name, customer_phone, order_type, delivery_address, delivery_pincode, subtotal, delivery_fee, total, status, payment_status, assigned_to, created_at, order_items(id, menu_item_id, item_name, unit_price, quantity), order_status_history(status, changed_at, changed_by_label)'
          )
          .order('created_at', { ascending: false });
        if (refreshed.error) {
          throw refreshed.error;
        }
        orders = refreshed.data;
      }
    }

    const assignedIds = [
      ...new Set((orders ?? []).map((o) => o.assigned_to).filter(Boolean)),
    ];

    const driverNameMap = new Map();
    if (assignedIds.length > 0) {
      const { data: drivers, error: driversError } = await supabaseAdmin
        .from('profiles')
        .select('id, name')
        .in('id', assignedIds);

      if (driversError) {
        throw driversError;
      }

      for (const driver of drivers ?? []) {
        driverNameMap.set(driver.id, driver.name);
      }
    }

    const formattedOrders = (orders ?? []).map((order) => ({
      id: order.id,
      ref: order.public_ref,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      orderType: order.order_type,
      deliveryAddress: order.delivery_address,
      deliveryPincode: order.delivery_pincode,
      subtotal: Number(order.subtotal),
      deliveryFee: Number(order.delivery_fee),
      total: Number(order.total),
      status: order.status,
      paymentStatus: order.payment_status,
      assignedTo: order.assigned_to,
      assignedToName: order.assigned_to
        ? (driverNameMap.get(order.assigned_to) ?? null)
        : null,
      createdAt: order.created_at,
      paymentDeadline: getPaymentDeadline(order.created_at),
      items: (order.order_items ?? []).map((item) => ({
        id: item.id,
        menuItemId: item.menu_item_id,
        name: item.item_name,
        unitPrice: Number(item.unit_price),
        quantity: item.quantity,
      })),
      history: [...(order.order_status_history ?? [])]
        .sort((a, b) => new Date(a.changed_at) - new Date(b.changed_at))
        .map((entry) => ({
          status: entry.status,
          changedAt: entry.changed_at,
          staffName: entry.changed_by_label,
        })),
    }));

    return Response.json({ orders: formattedOrders });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('GET /api/admin/orders error:', error);
    return serverError();
  }
}
