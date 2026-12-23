import Link from 'next/link';
import { SITE_CONFIG, SITE_THEME } from '@/lib/siteConfig';

/**
 * Dark footer aligned to the global max-w-7xl container with three columns on desktop.
 */
export default function PublicFooter() {
  return (
    <footer className="cafe-footer mt-auto bg-[var(--footer-bg)] text-[#FBF7F2]">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 text-base sm:px-6 md:grid-cols-3">
        {/* Column 1: Name, address & phone */}
        <div className="space-y-2">
          <p className="font-heading text-lg font-bold text-white">
            {SITE_CONFIG.name}
          </p>
          <p className="text-[#E8DDD1]">{SITE_CONFIG.formattedAddress}</p>
          <p>
            <a
              href={`tel:${SITE_CONFIG.telephone}`}
              className="inline-flex min-h-[44px] items-center font-medium text-[#FCEEE3] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
            >
              {SITE_CONFIG.telephone}
            </a>
          </p>
          {SITE_THEME === 'christmas' && (
            <p className="pt-1 text-sm font-medium text-[#FCEEE3]">
              Merry Christmas from Brew &amp; Bite
            </p>
          )}
        </div>

        {/* Column 2: Opening hours */}
        <div className="space-y-2">
          <p className="font-heading text-base font-bold text-white">
            Opening Hours
          </p>
          <p className="text-[#E8DDD1]">{SITE_CONFIG.openingHoursDisplay}</p>
        </div>

        {/* Column 3: Navigation links */}
        <div className="space-y-2">
          <p className="font-heading text-base font-bold text-white">
            Explore
          </p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-col items-start gap-1"
          >
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-[#FCEEE3] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
            >
              Home
            </Link>
            <Link
              href="/menu"
              className="inline-flex min-h-[44px] items-center text-[#FCEEE3] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
            >
              Menu
            </Link>
            <Link
              href="/track"
              className="inline-flex min-h-[44px] items-center text-[#FCEEE3] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
            >
              Track Order
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
