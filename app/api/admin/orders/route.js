import { requireRole } from '@/lib/auth';
import { getAdminOrdersAndMembers } from '@/lib/adminData';
import { serverError } from '@/lib/apiResponse';
import { handleAuthError } from '@/lib/routeHelpers';

/**
 * Handles GET /api/admin/orders to list all orders with items, history, and assigned driver name.
 */
export async function GET() {
  try {
    await requireRole(['admin']);
    const { orders } = await getAdminOrdersAndMembers();
    return Response.json({ orders });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('GET /api/admin/orders error:', error);
    return serverError();
  }
}
