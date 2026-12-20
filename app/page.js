import Link from 'next/link';
import { SITE_CONFIG, SITE_URL } from '@/lib/siteConfig';
import PublicFooter from '@/components/PublicFooter';

export const metadata = {
  title: {
    absolute: `${SITE_CONFIG.name} — Fresh Coffee, Snacks & Desserts in Kalamassery`,
  },
  description: SITE_CONFIG.description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${SITE_CONFIG.name} — Fresh Coffee, Snacks & Desserts in Kalamassery`,
    description: SITE_CONFIG.description,
    url: '/',
  },
};

/**
 * Public landing page with café intro, hours, address, menu link, and CafeOrCoffeeShop JSON-LD.
 */
export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: SITE_CONFIG.name,
    url: SITE_URL,
    telephone: SITE_CONFIG.telephone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.address.streetAddress,
      addressLocality: SITE_CONFIG.address.addressLocality,
      addressRegion: SITE_CONFIG.address.addressRegion,
      postalCode: SITE_CONFIG.address.postalCode,
      addressCountry: SITE_CONFIG.address.addressCountry,
    },
    openingHours: SITE_CONFIG.openingHours,
    servesCuisine: SITE_CONFIG.cuisine,
    hasMenu: `${SITE_URL}/menu`,
  };

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-stone-200 bg-white/70">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-4">
          <span className="text-base font-bold text-stone-900">
            {SITE_CONFIG.name}
          </span>
          <nav aria-label="Main navigation" className="flex gap-4 text-sm">
            <Link
              href="/menu"
              className="font-medium text-stone-800 underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Menu
            </Link>
            <Link
              href="/track"
              className="font-medium text-stone-800 underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Track Order
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-amber-800">
            {SITE_CONFIG.cuisine}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-stone-900">
            {SITE_CONFIG.name}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-700">
            {SITE_CONFIG.description} Order online for quick pickup or local
            delivery.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/menu"
              className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Browse Our Menu
            </Link>
            <Link
              href="/track"
              className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Track an Order
            </Link>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-base font-semibold text-stone-900">
              Opening Hours
            </h2>
            <p className="mt-2 text-sm text-stone-700">
              {SITE_CONFIG.openingHoursDisplay}
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-base font-semibold text-stone-900">Visit Us</h2>
            <p className="mt-2 text-sm text-stone-700">
              {SITE_CONFIG.formattedAddress}
            </p>
            <p className="mt-1 text-sm text-stone-700">
              <a
                href={`tel:${SITE_CONFIG.telephone}`}
                className="underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
              >
                {SITE_CONFIG.telephone}
              </a>
            </p>
          </div>
        </section>
      </main>

      <PublicFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
