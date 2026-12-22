import Image from 'next/image';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG, SITE_THEME, SITE_URL } from '@/lib/siteConfig';
import { compareCategories, slugifyCategory } from '@/lib/uiHelpers';
import BrandHeader from '@/components/BrandHeader';
import PublicFooter from '@/components/PublicFooter';
import FestiveDivider from '@/components/FestiveDivider';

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
 * Public landing page: full-width hero with right-bleeding photo, deterministic Today's pick,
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

  // Deterministic Today's pick: first active item with a photo
  const todaysPick = sortedActive.find((item) => Boolean(item.image_url)) ?? null;
  const heroImageSrc = todaysPick?.image_url || '/menu/cappuccino.jpg';
  const heroImageAlt = todaysPick
    ? todaysPick.description
      ? `${todaysPick.name}, ${todaysPick.description}`
      : todaysPick.name
    : 'Cappuccino with latte art in a white cup';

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
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-coffee-pattern">
      <BrandHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* Full-width Hero: solid cream text panel whose right edge slightly overlaps the photo */}
        <section className="relative grid items-center gap-8 md:grid-cols-[1fr_1.1fr] md:gap-0">
          <div className="animate-reveal relative z-10 rounded-r-[32px] bg-[var(--bg-cream)] py-4 md:-mr-10 md:pr-10">
            <p className="inline-flex items-center rounded-full bg-[var(--tint-peach)] px-4 py-1.5 text-sm font-semibold text-[var(--text-espresso)]">
              {SITE_CONFIG.cuisine}
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-[var(--text-espresso)] sm:text-5xl lg:text-6xl">
              Brew &amp; Bite{' '}
              <span className="text-[var(--accent-caramel)]">Café</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-[var(--text-muted)]">
              {SITE_CONFIG.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/menu"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--accent-caramel)] px-7 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
              >
                Order now
              </Link>
              <Link
                href="/track"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[var(--border-warm)] bg-white px-6 py-3 text-base font-semibold text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
              >
                Track order
              </Link>
            </div>
          </div>

          {/* Right-bleeding hero photo, rounded on left side only */}
          <div className="animate-reveal-delay relative md:-mr-6 lg:-mr-12">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-l-[40px] rounded-r-2xl md:rounded-r-none md:rounded-l-[48px]">
              <Image
                src={heroImageSrc}
                alt={heroImageAlt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 55vw"
                className="object-cover"
              />
            </div>

            {SITE_THEME === 'christmas' && (
              <span className="absolute right-3 top-3 z-20 rotate-12 rounded-full border-2 border-[var(--accent-gold)] bg-[var(--footer-bg)] px-4 py-2 text-sm font-bold text-white shadow-md sm:right-6 sm:top-5">
                Merry Christmas
              </span>
            )}
          </div>
        </section>

        <FestiveDivider />

        {/* Deterministic Today's pick feature */}
        {todaysPick && (
          <section className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px]">
              <Image
                src={todaysPick.image_url}
                alt={
                  todaysPick.description
                    ? `${todaysPick.name}, ${todaysPick.description}`
                    : todaysPick.name
                }
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-[var(--accent-caramel)]">
                Today&apos;s pick · {todaysPick.category}
              </p>
              <h2 className="text-3xl font-bold text-[var(--text-espresso)]">
                {todaysPick.name}
              </h2>
              {todaysPick.description && (
                <p className="text-base text-[var(--text-muted)]">
                  {todaysPick.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-5 pt-2">
                <span className="text-xl font-bold text-[var(--text-espresso)]">
                  ₹{Number(todaysPick.price).toFixed(2)}
                </span>
                <Link
                  href={`/menu#${slugifyCategory(todaysPick.category)}`}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-6 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                >
                  Order
                </Link>
              </div>
            </div>
          </section>
        )}

        <FestiveDivider />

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
      </main>

      <PublicFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
