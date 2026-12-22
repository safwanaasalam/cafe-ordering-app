import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';

/**
 * Shared top navigation header aligned to the global max-w-7xl container.
 * Pass `variant="mocha"` on the homepage for the transparent dark-espresso style.
 * Pass `primaryLink="home"` on /menu to show "Home" instead of "Menu".
 */
export default function BrandHeader({ variant = 'default', primaryLink = 'menu' }) {
  const isMocha = variant === 'mocha';
  const showHomeLink = primaryLink === 'home';

  return (
    <header
      className={
        isMocha
          ? 'border-b border-[#3B1D0E]/15 bg-transparent'
          : 'border-b border-[var(--border-warm)] bg-[var(--bg-cream)]/95 backdrop-blur-xs'
      }
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 py-4 sm:gap-3 sm:px-6">
        <Link
          href="/"
          className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full text-sm font-bold sm:gap-2.5 sm:pr-2 sm:text-lg ${
            isMocha
              ? 'text-[#2B1B12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B1D0E]'
              : 'text-[var(--text-espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10 ${
              isMocha
                ? 'bg-[#3B1D0E] text-[#FBF7F2]'
                : 'bg-[var(--accent-caramel)] text-white'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 sm:h-5 sm:w-5"
            >
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            </svg>
          </span>
          <span>{SITE_CONFIG.name}</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-1.5 sm:gap-2"
        >
          <Link
            href={showHomeLink ? '/' : '/menu'}
            className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-2.5 text-sm font-medium transition sm:px-4 sm:text-base ${
              isMocha
                ? 'text-[#2B1B12] hover:bg-[#3B1D0E]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B1D0E]'
                : 'text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]'
            }`}
          >
            {showHomeLink ? 'Home' : 'Menu'}
          </Link>
          <Link
            href="/track"
            className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border px-2.5 text-sm font-medium transition sm:px-4 sm:text-base ${
              isMocha
                ? 'border-[#3B1D0E]/35 bg-transparent text-[#2B1B12] hover:bg-[#3B1D0E]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B1D0E]'
                : 'border-[var(--border-warm)] bg-white text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]'
            }`}
          >
            Track order
          </Link>
        </nav>
      </div>
    </header>
  );
}
