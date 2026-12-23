/**
 * Single source of truth for allowed menu categories and their display order.
 */
export const MENU_CATEGORIES = [
  'Hot Beverages',
  'Cold Beverages',
  'Snacks',
  'Desserts',
];

/**
 * Returns true if `category` is one of the allowed menu categories.
 */
export function isValidMenuCategory(category) {
  return typeof category === 'string' && MENU_CATEGORIES.includes(category);
}

const LOCAL_MENU_IMAGE_REGEX =
  /^\/menu\/[A-Za-z0-9][A-Za-z0-9._/-]*\.(jpg|jpeg|png|webp|avif)$/i;

export const MENU_IMAGE_URL_ERROR =
  'Image path must be empty or a local /menu/... image (.jpg, .jpeg, .png, .webp, or .avif)';

/**
 * Returns true if `imageUrl` is empty/null or a safe local `/menu/...` image path.
 */
export function isValidMenuImageUrl(imageUrl) {
  if (imageUrl === null || imageUrl === undefined) {
    return true;
  }
  if (typeof imageUrl !== 'string') {
    return false;
  }
  const trimmed = imageUrl.trim();
  if (!trimmed) {
    return true;
  }
  if (trimmed.includes('..') || trimmed.includes('//')) {
    return false;
  }
  return LOCAL_MENU_IMAGE_REGEX.test(trimmed);
}
