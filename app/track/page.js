import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';
import TrackOrderClient from '@/components/TrackOrderClient';
import PublicFooter from '@/components/PublicFooter';

export const metadata = {
  title: 'Track Order',
  description: `Check the live status of your ${SITE_CONFIG.name} order using your 10-character order reference.`,
  alternates: {
    canonical: '/track',
  },
  openGraph: {
    title: `Track Order | ${SITE_CONFIG.name}`,
    description: `Check the live status of your ${SITE_CONFIG.name} order.`,
    url: '/track',
  },
};

/**
 * Public order tracking lookup page.
 */
export default function TrackOrderPage() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-stone-200 bg-white/70">
        <div className="mx-auto flex w-full max-w-2xl items-end justify-between gap-4 px-4 py-4">
          <div>
            <Link
              href="/"
              className="text-sm font-medium text-amber-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              {SITE_CONFIG.name}
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-stone-900">
              Track Order
            </h1>
          </div>
          <nav aria-label="Track order navigation" className="flex gap-4 text-sm">
            <Link
              href="/menu"
              className="font-medium text-stone-800 underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Back to Menu
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 py-8">
        <TrackOrderClient />
      </main>

      <PublicFooter />
    </div>
  );
}
