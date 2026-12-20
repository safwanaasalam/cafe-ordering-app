'use client';

import { useState } from 'react';
import { slugifyCategory } from '@/lib/uiHelpers';

/**
 * Horizontally scrollable category pill bar on phones; highlights the active category.
 */
export default function CategoryPills({ categories }) {
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? '');

  if (categories.length === 0) return null;

  return (
    <nav
      aria-label="Menu categories"
      className="mb-8 flex gap-2.5 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0"
    >
      {categories.map((category) => {
        const isActive = activeCategory === category;
        return (
          <a
            key={category}
            href={`#${slugifyCategory(category)}`}
            onClick={() => setActiveCategory(category)}
            className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full px-5 text-base font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] ${
              isActive
                ? 'bg-[var(--accent-caramel)] text-white'
                : 'border border-[var(--border-warm)] bg-white text-[var(--text-espresso)] hover:bg-[var(--tint-sand)]'
            }`}
          >
            {category}
          </a>
        );
      })}
    </nav>
  );
}
