import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { serverError } from '@/lib/apiResponse';
import { handleAuthError } from '@/lib/routeHelpers';

/**
 * Handles GET /api/admin/delivery-members to list all staff profiles with role "delivery".
 */
export async function GET() {
  try {
    await requireRole(['admin']);

    const { data: members, error } = await supabaseAdmin
      .from('profiles')
      .select('id, name')
      .eq('role', 'delivery')
      .order('name', { ascending: true });

    if (error) {
      throw error;
    }

    return Response.json({ members: members ?? [] });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('GET /api/admin/delivery-members error:', error);
    return serverError();
  }
}
