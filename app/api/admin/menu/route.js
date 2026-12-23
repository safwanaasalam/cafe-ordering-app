import { requireRole } from '@/lib/auth';
import {
  isValidMenuCategory,
  isValidMenuImageUrl,
  MENU_CATEGORIES,
  MENU_IMAGE_URL_ERROR,
} from '@/lib/menuCategories';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { badRequest, serverError } from '@/lib/apiResponse';
import { handleAuthError, parseJsonBody } from '@/lib/routeHelpers';

/**
 * Parses and validates a non-negative price value.
 */
function parseValidPrice(value) {
  if (
    value === '' ||
    value === null ||
    value === undefined ||
    typeof value === 'boolean'
  ) {
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return null;
  }
  return Math.round(num * 100) / 100;
}

/**
 * Handles GET /api/admin/menu to return all menu items (including disabled ones).
 */
export async function GET() {
  try {
    await requireRole(['admin']);

    const { data: items, error } = await supabaseAdmin
      .from('menu_items')
      .select('id, name, category, description, price, image_url, is_active, created_at')
      .order('category', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      throw error;
    }

    return Response.json({ items: items ?? [] });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('GET /api/admin/menu error:', error);
    return serverError();
  }
}

/**
 * Handles POST /api/admin/menu to create a new menu item.
 */
export async function POST(request) {
  try {
    await requireRole(['admin']);

    const parsed = await parseJsonBody(request);
    if (parsed.errorResponse) {
      return parsed.errorResponse;
    }

    const body = parsed.data;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) {
      return badRequest('Item name is required');
    }

    const category =
      typeof body.category === 'string' ? body.category.trim() : '';
    if (!isValidMenuCategory(category)) {
      return badRequest(
        `Category must be one of: ${MENU_CATEGORIES.join(', ')}`
      );
    }

    const price = parseValidPrice(body.price);
    if (price === null) {
      return badRequest('Price must be a number greater than or equal to 0');
    }

    const description =
      typeof body.description === 'string' && body.description.trim()
        ? body.description.trim()
        : null;
    const rawImageUrl = body.imageUrl ?? body.image_url;
    if (rawImageUrl !== undefined && rawImageUrl !== null && typeof rawImageUrl !== 'string') {
      return badRequest(MENU_IMAGE_URL_ERROR);
    }
    const imageUrl =
      typeof rawImageUrl === 'string' && rawImageUrl.trim()
        ? rawImageUrl.trim()
        : null;
    if (!isValidMenuImageUrl(imageUrl)) {
      return badRequest(MENU_IMAGE_URL_ERROR);
    }

    const { data: item, error } = await supabaseAdmin
      .from('menu_items')
      .insert({
        name,
        category,
        description,
        price,
        image_url: imageUrl,
        is_active: true,
      })
      .select('id, name, category, description, price, image_url, is_active, created_at')
      .single();

    if (error) {
      throw error;
    }

    return Response.json({ item }, { status: 201 });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('POST /api/admin/menu error:', error);
    return serverError();
  }
}
