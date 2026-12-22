import Image from 'next/image';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG, SITE_URL } from '@/lib/siteConfig';
import { compareCategories, slugifyCategory } from '@/lib/uiHelpers';
import BrandHeader from '@/components/BrandHeader';
import PublicFooter from '@/components/PublicFooter';

export const dynamic = 'force-dynamic';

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
 * Public landing page: photographic campaign hero with menu categories,
 * plain hours & address strip, and CafeOrCoffeeShop JSON-LD.
 */
export default async function HomePage() {
  const { data: activeItems } = await supabaseAdmin
    .from('menu_items')
    .select('id, name, category, description, price, image_url')
    .eq('is_active', true)
    .order('name', { ascending: true });

  const sortedActive = [...(activeItems ?? [])].sort((a, b) => {
    const catCmp = compareCategories(a.category || '', b.category || '');
    if (catCmp !== 0) return catCmp;
    return (a.name || '').localeCompare(b.name || '');
  });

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
    <div className="cafe-home flex min-h-dvh flex-col overflow-x-clip">
      <BrandHeader />
      <main className="flex-1">
        <section className="cafe-campaign">
          <div className="cafe-campaign-art animate-reveal-delay">
            <div className="cafe-campaign-shape" aria-hidden="true" />
            <div className="cafe-campaign-coffee">
              <Image src="/menu/cappuccino.jpg" alt="A ceramic cup of cappuccino with latte art" fill preload sizes="(max-width: 767px) 64vw, 42vw" className="object-cover" />
            </div>
            <div className="cafe-campaign-iced">
              <Image src="/menu/cold-coffee.jpg" alt="Iced coffee with milk swirling through the glass" fill sizes="(max-width: 767px) 38vw, 24vw" className="object-cover" />
            </div>
            <div className="cafe-campaign-bite">
              <Image src="/menu/brownie.jpg" alt="Chocolate brownies with raspberries" fill sizes="(max-width: 767px) 25vw, 15vw" className="object-cover" />
            </div>
          </div>
          <div className="cafe-campaign-copy animate-reveal">
            <h1>YOUR COFFEE.<br />YOUR <span>BREAK.</span></h1>
            <p>Freshly brewed coffee, warm snacks and house-made desserts in Kalamassery.</p>
            <div className="cafe-campaign-actions">
              <Link href="/menu" className="cafe-ink-button">Explore the menu <span aria-hidden="true">↗</span></Link>
              <Link href="/track" className="cafe-outline-button">Track order</Link>
            </div>
          </div>
        </section>
        {sortedActive.length > 0 && (
          <nav className="cafe-category-strip" aria-label="Browse menu categories">
            {[...new Set(sortedActive.map(item => item.category || 'Other'))].map(category => (
              <Link key={category} href={`/menu#${slugifyCategory(category)}`}>{category}<span aria-hidden="true">↗</span></Link>
            ))}
          </nav>
        )}
        <div className="cafe-home-details mx-auto w-full px-4 py-12 sm:px-6 sm:py-20">

          {/* Hours & Address plain strip with thin dividers (no boxes) */}
          <section className="grid gap-6 divide-y divide-[var(--border-warm)] py-2 md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="pb-4 md:pb-0 md:pr-8">
              <h2 className="text-xl font-bold text-[var(--text-espresso)]">
                Opening Hours
              </h2>
              <p className="mt-2 text-base text-[var(--text-muted)]">
                {SITE_CONFIG.openingHoursDisplay}
              </p>
            </div>

            <div className="pt-4 md:pl-8 md:pt-0">
              <h2 className="text-xl font-bold text-[var(--text-espresso)]">
                Visit Us
              </h2>
              <p className="mt-2 text-base text-[var(--text-muted)]">
                {SITE_CONFIG.formattedAddress}
              </p>
              <p className="mt-1">
                <a
                  href={`tel:${SITE_CONFIG.telephone}`}
                  className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--accent-caramel)] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                >
                  {SITE_CONFIG.telephone}
                </a>
              </p>
            </div>
          </section>
        </div>
      </main>
      <PublicFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
