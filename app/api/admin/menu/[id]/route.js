import { requireRole } from '@/lib/auth';
import {
  isValidMenuCategory,
  isValidMenuImageUrl,
  MENU_CATEGORIES,
  MENU_IMAGE_URL_ERROR,
} from '@/lib/menuCategories';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { badRequest, errorResponse, serverError } from '@/lib/apiResponse';
import {
  handleAuthError,
  isValidUuid,
  parseJsonBody,
} from '@/lib/routeHelpers';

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
 * Handles PATCH /api/admin/menu/[id] to edit a menu item or toggle is_active.
 */
export async function PATCH(request, { params }) {
  try {
    await requireRole(['admin']);
    const { id } = await params;

    if (!isValidUuid(id)) {
      return badRequest('Invalid menu item id');
    }

    const parsed = await parseJsonBody(request);
    if (parsed.errorResponse) {
      return parsed.errorResponse;
    }

    const body = parsed.data;
    const updates = {};

    if (Object.hasOwn(body, 'name')) {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name) {
        return badRequest('Item name cannot be empty');
      }
      updates.name = name;
    }

    if (Object.hasOwn(body, 'category')) {
      const category =
        typeof body.category === 'string' ? body.category.trim() : '';
      if (!isValidMenuCategory(category)) {
        return badRequest(
          `Category must be one of: ${MENU_CATEGORIES.join(', ')}`
        );
      }
      updates.category = category;
    }

    if (Object.hasOwn(body, 'description')) {
      updates.description =
        typeof body.description === 'string' && body.description.trim()
          ? body.description.trim()
          : null;
    }

    if (Object.hasOwn(body, 'price')) {
      const price = parseValidPrice(body.price);
      if (price === null) {
        return badRequest('Price must be a number greater than or equal to 0');
      }
      updates.price = price;
    }

    if (Object.hasOwn(body, 'imageUrl') || Object.hasOwn(body, 'image_url')) {
      const rawImageUrl = body.imageUrl ?? body.image_url;
      if (rawImageUrl !== undefined && rawImageUrl !== null && typeof rawImageUrl !== 'string') {
        return badRequest(MENU_IMAGE_URL_ERROR);
      }
      const normalizedImageUrl =
        typeof rawImageUrl === 'string' && rawImageUrl.trim()
          ? rawImageUrl.trim()
          : null;
      if (!isValidMenuImageUrl(normalizedImageUrl)) {
        return badRequest(MENU_IMAGE_URL_ERROR);
      }
      updates.image_url = normalizedImageUrl;
    }

    if (Object.hasOwn(body, 'isActive') || Object.hasOwn(body, 'is_active')) {
      const activeVal = body.isActive ?? body.is_active;
      if (typeof activeVal !== 'boolean') {
        return badRequest('isActive must be a boolean');
      }
      updates.is_active = activeVal;
    }

    if (Object.keys(updates).length === 0) {
      return badRequest('No valid fields provided to update');
    }

    const { data: item, error } = await supabaseAdmin
      .from('menu_items')
      .update(updates)
      .eq('id', id)
      .select('id, name, category, description, price, image_url, is_active, created_at')
      .maybeSingle();

    if (error) {
      throw error;
    }
    if (!item) {
      return errorResponse('Menu item not found', 404);
    }

    return Response.json({ item });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error('PATCH /api/admin/menu/[id] error:', error);
    return serverError();
  }
}
