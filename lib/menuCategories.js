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
