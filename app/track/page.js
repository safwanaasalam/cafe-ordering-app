import { SITE_CONFIG } from '@/lib/siteConfig';
import BrandHeader from '@/components/BrandHeader';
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
    <div className="flex min-h-dvh flex-col">
      <BrandHeader />

      <main className="cafe-transaction cafe-track mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-[var(--text-espresso)] sm:text-4xl">
            Track <span className="text-[var(--accent-caramel)]">Order</span>
          </h1>
          <p className="mt-2 text-base text-[var(--text-muted)]">
            Enter your 10-character order reference to view live updates.
          </p>
        </div>

        <TrackOrderClient />
      </main>

      <PublicFooter />
    </div>
  );
}
