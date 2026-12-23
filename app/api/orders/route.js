import crypto from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { DELIVERY_FEE } from '@/lib/orderRules';
import { badRequest, serverError } from '@/lib/apiResponse';
import { isValidUuid, parseJsonBody } from '@/lib/routeHelpers';

const MAX_ORDER_LINES = 50;
const MAX_ITEM_QUANTITY = 20;

/**
 * Validates the incoming order payload and returns either `{ error }` or normalized `{ data }`.
 */
function validateOrderPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid request body' };
  }

  const customerName =
    typeof body.customerName === 'string' ? body.customerName.trim() : '';
  if (!customerName) {
    return { error: 'Customer name is required' };
  }

  const customerPhone =
    typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
  if (!/^\d{10}$/.test(customerPhone)) {
    return { error: 'Customer phone must be exactly 10 digits' };
  }

  const { orderType, items } = body;
  if (orderType !== 'pickup' && orderType !== 'delivery') {
    return { error: 'Order type must be either "pickup" or "delivery"' };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Order must contain at least one item' };
  }
  if (items.length > MAX_ORDER_LINES) {
    return { error: `Order cannot contain more than ${MAX_ORDER_LINES} item lines` };
  }

  const mergedQuantities = new Map();
  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { error: 'Each order item must be an object' };
    }
    const menuItemId =
      typeof item.menuItemId === 'string' ? item.menuItemId.trim() : '';
    if (!isValidUuid(menuItemId)) {
      return { error: 'Each order item must include a valid menuItemId' };
    }
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_ITEM_QUANTITY
    ) {
      return { error: 'Each item quantity must be a whole number from 1 to 20' };
    }
    const mergedQuantity = (mergedQuantities.get(menuItemId) ?? 0) + item.quantity;
    if (mergedQuantity > MAX_ITEM_QUANTITY) {
      return { error: 'Each item quantity must be a whole number from 1 to 20' };
    }
    mergedQuantities.set(menuItemId, mergedQuantity);
  }

  const normalizedItems = Array.from(
    mergedQuantities,
    ([menuItemId, quantity]) => ({ menuItemId, quantity })
  );

  const deliveryAddress =
    typeof body.deliveryAddress === 'string' ? body.deliveryAddress.trim() : '';
  const deliveryPincode =
    typeof body.deliveryPincode === 'string' ? body.deliveryPincode.trim() : '';

  if (orderType === 'delivery') {
    if (!deliveryAddress) {
      return { error: 'Delivery address is required for delivery orders' };
    }
    if (!deliveryPincode) {
      return { error: 'Delivery pincode is required for delivery orders' };
    }
  }

  return {
    data: {
      customerName,
      customerPhone,
      orderType,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress : null,
      deliveryPincode: orderType === 'delivery' ? deliveryPincode : null,
      items: normalizedItems,
    },
  };
}

/**
 * Handles POST /api/orders to validate, price, and persist a new customer order.
 */
export async function POST(request) {
  try {
    const parsed = await parseJsonBody(request);
    if (parsed.errorResponse) {
      return parsed.errorResponse;
    }

    // 1. Validate request payload
    const validation = validateOrderPayload(parsed.data);
    if (validation.error) {
      return badRequest(validation.error);
    }
    const {
      customerName,
      customerPhone,
      orderType,
      deliveryAddress,
      deliveryPincode,
      items,
    } = validation.data;

    // 2. For delivery orders, verify the pincode is serviceable
    if (orderType === 'delivery') {
      const { data: pincodeRow, error: pincodeError } = await supabaseAdmin
        .from('service_pincodes')
        .select('pincode')
        .eq('pincode', deliveryPincode)
        .maybeSingle();

      if (pincodeError) {
        throw pincodeError;
      }
      if (!pincodeRow) {
        return badRequest('Sorry, we do not deliver to this pincode');
      }
    }

    // 3. Fetch active menu items from the database
    const uniqueIds = [...new Set(items.map((item) => item.menuItemId))];
    const { data: menuItems, error: menuError } = await supabaseAdmin
      .from('menu_items')
      .select('id, name, price')
      .in('id', uniqueIds)
      .eq('is_active', true);

    if (menuError) {
      throw menuError;
    }

    const menuItemMap = new Map((menuItems ?? []).map((m) => [m.id, m]));
    if (menuItemMap.size !== uniqueIds.length) {
      return badRequest('One or more menu items are invalid or unavailable');
    }

    // 4. Calculate totals on the server
    const rawSubtotal = items.reduce((sum, item) => {
      const menuItem = menuItemMap.get(item.menuItemId);
      return sum + Number(menuItem.price) * item.quantity;
    }, 0);
    const subtotal = Math.round(rawSubtotal * 100) / 100;
    const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
    const total = Math.round((subtotal + deliveryFee) * 100) / 100;

    // 5. Generate a random public reference
    const ref = crypto.randomBytes(5).toString('hex').toUpperCase();

    // 6. Atomically insert order, order items (snapshots), and initial status history
    const orderItemRows = items.map((item) => {
      const menuItem = menuItemMap.get(item.menuItemId);
      return {
        menu_item_id: menuItem.id,
        item_name: menuItem.name,
        unit_price: Number(menuItem.price),
        quantity: item.quantity,
      };
    });

    const { error: createError } = await supabaseAdmin.rpc(
      'create_order_with_items',
      {
        p_public_ref: ref,
        p_customer_name: customerName,
        p_customer_phone: customerPhone,
        p_order_type: orderType,
        p_delivery_address: deliveryAddress,
        p_delivery_pincode: deliveryPincode,
        p_subtotal: subtotal,
        p_delivery_fee: deliveryFee,
        p_total: total,
        p_items: orderItemRows,
      }
    );

    if (createError) {
      throw createError;
    }

    // 7. Return order summary
    return Response.json({ ref, subtotal, deliveryFee, total }, { status: 201 });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return serverError();
  }
}
