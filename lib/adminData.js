import 'server-only';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { expireIfUnpaid } from '@/lib/orderExpiry';
import { getPaymentDeadline } from '@/lib/orderRules';

/**
 * Fetches all orders (with items, history, and assigned driver name) and delivery members
 * in parallel. Lazily expires unpaid Placed orders and merges updates in memory without
 * re-querying the orders table.
 */
export async function getAdminOrdersAndMembers() {
  const [
    { data: orders, error: ordersError },
    { data: members, error: membersError },
  ] = await Promise.all([
    supabaseAdmin
      .from('orders')
      .select(
        'id, public_ref, customer_name, customer_phone, order_type, delivery_address, delivery_pincode, subtotal, delivery_fee, total, status, payment_status, assigned_to, created_at, order_items(id, menu_item_id, item_name, unit_price, quantity), order_status_history(status, changed_at, changed_by_label)'
      )
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('profiles')
      .select('id, name')
      .eq('role', 'delivery')
      .order('name', { ascending: true }),
  ]);

  if (ordersError) throw ordersError;
  if (membersError) throw membersError;

  const driverNameMap = new Map(
    (members ?? []).map((driver) => [driver.id, driver.name])
  );

  // Lazily expire any unpaid Placed orders past the payment window
  const unpaidPlaced = (orders ?? []).filter(
    (o) => o.status === 'Placed' && o.payment_status !== 'paid'
  );

  const expiredById = new Map();
  if (unpaidPlaced.length > 0) {
    const results = await Promise.all(unpaidPlaced.map(expireIfUnpaid));
    const expiredAt = new Date().toISOString();
    for (const res of results) {
      if (res.expired) {
        expiredById.set(res.order.id, {
          status: res.order.status,
          payment_status: res.order.payment_status,
          changed_at: expiredAt,
        });
      }
    }
  }

  const formattedOrders = (orders ?? []).map((order) => {
    const expiredPatch = expiredById.get(order.id);
    const status = expiredPatch ? expiredPatch.status : order.status;
    const paymentStatus = expiredPatch
      ? expiredPatch.payment_status
      : order.payment_status;

    const rawHistory = [...(order.order_status_history ?? [])];
    if (expiredPatch) {
      rawHistory.push({
        status: 'Cancelled',
        changed_at: expiredPatch.changed_at,
        changed_by_label: 'System (payment timeout)',
      });
    }

    return {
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
      status,
      paymentStatus,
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
      history: rawHistory
        .sort((a, b) => new Date(a.changed_at) - new Date(b.changed_at))
        .map((entry) => ({
          status: entry.status,
          changedAt: entry.changed_at,
          staffName: entry.changed_by_label,
        })),
    };
  });

  return {
    orders: formattedOrders,
    members: members ?? [],
  };
}
