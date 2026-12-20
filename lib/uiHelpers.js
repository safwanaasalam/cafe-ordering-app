import { MENU_CATEGORIES } from '@/lib/menuCategories';

const CATEGORY_TINT_MAP = {
  'Hot Beverages': 'bg-[var(--tint-peach)]',
  'Cold Beverages': 'bg-[var(--tint-sage)]',
  Snacks: 'bg-[var(--tint-sand)]',
  Desserts: 'bg-[var(--tint-blush)]',
};

const CATEGORY_TINTS = [
  'bg-[var(--tint-peach)]',
  'bg-[var(--tint-sage)]',
  'bg-[var(--tint-sand)]',
  'bg-[var(--tint-blush)]',
];

/**
 * Returns a distinct pastel background class for each menu category.
 */
export function getCategoryTint(category = '') {
  if (Object.hasOwn(CATEGORY_TINT_MAP, category)) {
    return CATEGORY_TINT_MAP[category];
  }
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = (hash * 31 + category.charCodeAt(i)) % CATEGORY_TINTS.length;
  }
  return CATEGORY_TINTS[Math.abs(hash) % CATEGORY_TINTS.length];
}

/**
 * Sorts category names in the fixed order from MENU_CATEGORIES, putting unknown categories last.
 */
export function compareCategories(a, b) {
  const idxA = MENU_CATEGORIES.indexOf(a);
  const idxB = MENU_CATEGORIES.indexOf(b);
  if (idxA !== -1 && idxB !== -1) return idxA - idxB;
  if (idxA !== -1) return -1;
  if (idxB !== -1) return 1;
  return a.localeCompare(b);
}

/**
 * Converts a category name into a URL-safe anchor ID.
 */
export function slugifyCategory(category = '') {
  return `category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}
