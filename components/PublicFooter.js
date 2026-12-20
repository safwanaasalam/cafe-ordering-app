import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';

/**
 * Dark espresso footer for public pages displaying business name, address, phone, and links.
 */
export default function PublicFooter() {
  return (
    <footer className="mt-auto bg-[#2B1B12] text-[#FBF7F2]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 text-base sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="font-heading text-lg font-bold text-white">
            {SITE_CONFIG.name}
          </p>
          <p className="text-[#E8DDD1]">{SITE_CONFIG.formattedAddress}</p>
          <p className="text-[#E8DDD1]">{SITE_CONFIG.openingHoursDisplay}</p>
          <p>
            <a
              href={`tel:${SITE_CONFIG.telephone}`}
              className="inline-flex min-h-[44px] items-center font-medium text-[#FCEEE3] underline hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
            >
              {SITE_CONFIG.telephone}
            </a>
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-full px-3 text-[#FCEEE3] underline hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
          >
            Home
          </Link>
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center rounded-full px-3 text-[#FCEEE3] underline hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
          >
            Menu
          </Link>
          <Link
            href="/track"
            className="inline-flex min-h-[44px] items-center rounded-full px-3 text-[#FCEEE3] underline hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEEE3]"
          >
            Track Order
          </Link>
        </nav>
      </div>
    </footer>
  );
}
