import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';

/**
 * Shared top navigation header for customer-facing pages.
 */
export default function BrandHeader({ maxWidthClass = 'max-w-5xl' }) {
  return (
    <header className="border-b border-[var(--border-warm)] bg-[var(--bg-cream)]/95 backdrop-blur-xs">
      <div
        className={`mx-auto flex w-full ${maxWidthClass} items-center justify-between gap-4 px-4 py-4`}
      >
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full pr-2 text-lg font-bold text-[var(--text-espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-caramel)] text-white"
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
            className="inline-flex min-h-[44px] items-center rounded-full px-4 text-base font-medium text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
          >
            Menu
          </Link>
          <Link
            href="/track"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-4 text-base font-medium text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
          >
            Track order
          </Link>
        </nav>
      </div>
    </header>
  );
}
