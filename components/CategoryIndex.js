'use client';

import { useEffect, useState } from 'react';
import { slugifyCategory } from '@/lib/uiHelpers';

/**
 * Sticky category index on desktop (left rail) and horizontally scrollable pill bar on phones.
 * Uses IntersectionObserver to highlight the category section currently in view.
 */
export default function CategoryIndex({ categories }) {
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? '');

  useEffect(() => {
    if (categories.length === 0) return;

    const elements = categories
      .map((cat) => document.getElementById(slugifyCategory(cat)))
      .filter(Boolean);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible.length > 0) {
          const matched = categories.find(
            (cat) => slugifyCategory(cat) === visible[0].target.id
          );
          if (matched) {
            setActiveCategory(matched);
          }
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0.01,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [categories]);

  if (categories.length === 0) return null;

  return (
    <aside className="lg:sticky lg:top-6 lg:z-10 lg:self-start">
      <nav
        aria-label="Menu categories"
        className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
      >
        {categories.map((category) => {
          const isActive = activeCategory === category;
          return (
            <a
              key={category}
              href={`#${slugifyCategory(category)}`}
              onClick={() => setActiveCategory(category)}
              className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full px-4 py-2 text-base font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] lg:rounded-2xl ${
                isActive
                  ? 'bg-[var(--active-bg)] text-white'
                  : 'border border-[var(--border-warm)] bg-white text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] lg:border-transparent lg:bg-transparent'
              }`}
            >
              {category}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
