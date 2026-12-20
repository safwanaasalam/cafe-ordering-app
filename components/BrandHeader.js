import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';

/**
 * Shared top navigation header aligned to the global max-w-5xl container.
 */
export default function BrandHeader() {
  return (
    <header className="border-b border-[var(--border-warm)] bg-[var(--bg-cream)]/95 backdrop-blur-xs">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-full pr-2 text-base font-bold text-[var(--text-espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] sm:text-lg"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-caramel)] text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            </svg>
          </span>
          <span>{SITE_CONFIG.name}</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-2">
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-3.5 text-base font-medium text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] sm:px-4"
          >
            Menu
          </Link>
          <Link
            href="/track"
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border border-[var(--border-warm)] bg-white px-3.5 text-base font-medium text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] sm:px-4"
          >
            Track order
          </Link>
        </nav>
      </div>
    </header>
  );
}
