import Image from 'next/image';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG, SITE_THEME, SITE_URL } from '@/lib/siteConfig';
import { compareCategories, slugifyCategory } from '@/lib/uiHelpers';
import BrandHeader from '@/components/BrandHeader';
import PublicFooter from '@/components/PublicFooter';
import FestiveDivider from '@/components/FestiveDivider';
import FrostWebBackground from '@/components/FrostWebBackground';
import SnowfallBackground from '@/components/SnowfallBackground';
import HeroCoffeeBeans from '@/components/HeroCoffeeBeans';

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
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-coffee-pattern">
      {SITE_THEME === 'christmas' && (
        <>
          <FrostWebBackground />
          <SnowfallBackground />
        </>
      )}

      <div className="relative z-10 flex flex-1 flex-col">
        <div className="bg-[#9B8079]">
          <BrandHeader variant="mocha" />

          {/* Full-width dusty mocha vintage campaign hero */}
          <section className="relative w-full overflow-hidden py-16 sm:py-24">
          <HeroCoffeeBeans />

          <div className="animate-reveal relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
            {/* Steaming coffee cup icon */}
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              fill="none"
              className="mb-3 h-12 w-12 text-[#3B1D0E] sm:h-14 sm:w-14"
            >
              <path
                d="M27 16c0-4 4-5 4-9M36 15c0-4 4-5 4-9"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M14 26h28v13a14 14 0 0 1-28 0V26Z"
                fill="currentColor"
              />
              <path
                d="M42 29h5a6 6 0 0 1 0 12h-5"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <ellipse
                cx="28"
                cy="26"
                rx="11"
                ry="2.2"
                fill="#E8D7CD"
                opacity="0.7"
              />
            </svg>

            <h1 className="flex flex-col items-center">
              <span
                style={{ fontFamily: 'var(--font-display), Georgia, serif' }}
                className="text-5xl font-extrabold tracking-tight text-[#3B1D0E] sm:text-6xl lg:text-7xl"
              >
                Brew &amp; Bite
              </span>
              <span className="mt-1 flex items-center gap-4 sm:gap-6">
                <span
                  aria-hidden="true"
                  className="h-[2.5px] w-10 rounded-full bg-[#3B1D0E] sm:w-16"
                />
                <span
                  style={{ fontFamily: 'var(--font-script), cursive' }}
                  className="text-4xl font-normal text-[#7D1524] sm:text-5xl lg:text-6xl"
                >
                  Café
                </span>
                <span
                  aria-hidden="true"
                  className="h-[2.5px] w-10 rounded-full bg-[#3B1D0E] sm:w-16"
                />
              </span>
            </h1>

            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.26em] text-[#2B1B12] sm:text-base">
              COFFEE &bull; SNACKS &bull; DESSERTS
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/menu"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#7D1524] px-8 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#64101C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Order now
              </Link>
              <Link
                href="/track"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[#3B1D0E]/35 bg-[#FBF7F2]/90 px-7 py-3 text-base font-semibold text-[#2B1B12] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B1D0E]"
              >
                Track order
              </Link>
            </div>
          </div>
          </section>
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12">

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
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
