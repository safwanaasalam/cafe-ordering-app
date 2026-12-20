import { requireRole } from '@/lib/auth';
import { errorResponse, serverError } from '@/lib/apiResponse';

/**
 * Handles GET /api/me to return the authenticated staff member's role and name.
 */
export async function GET() {
  try {
    const { role, name } = await requireRole(['admin', 'delivery']);
    return Response.json({ role, name });
  } catch (error) {
    if (error?.status === 401 || error?.status === 403) {
      return errorResponse(error.message, error.status);
    }
    console.error('GET /api/me error:', error);
    return serverError();
  }
}
