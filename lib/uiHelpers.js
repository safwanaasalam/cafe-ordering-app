const CATEGORY_TINTS = [
  'bg-[var(--tint-peach)]',
  'bg-[var(--tint-sage)]',
  'bg-[var(--tint-blush)]',
  'bg-[var(--tint-sand)]',
];

/**
 * Returns a deterministic pastel background class for a given menu category.
 */
export function getCategoryTint(category = '') {
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = (hash * 31 + category.charCodeAt(i)) % CATEGORY_TINTS.length;
  }
  return CATEGORY_TINTS[Math.abs(hash) % CATEGORY_TINTS.length];
}

/**
 * Converts a category name into a URL-safe anchor ID.
 */
export function slugifyCategory(category = '') {
  return `category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}
