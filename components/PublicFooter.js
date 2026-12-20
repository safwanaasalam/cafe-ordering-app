import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';

/**
 * Shared footer for public pages displaying business name, address, phone, and links.
 */
export default function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-white/70">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-6 text-sm text-stone-700 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-semibold text-stone-900">{SITE_CONFIG.name}</p>
          <p>{SITE_CONFIG.formattedAddress}</p>
          <p>
            <a
              href={`tel:${SITE_CONFIG.telephone}`}
              className="underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              {SITE_CONFIG.telephone}
            </a>
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex gap-4">
          <Link
            href="/"
            className="underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
          >
            Home
          </Link>
          <Link
            href="/menu"
            className="underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
          >
            Menu
          </Link>
          <Link
            href="/track"
            className="underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
          >
            Track Order
          </Link>
        </nav>
      </div>
    </footer>
  );
}
