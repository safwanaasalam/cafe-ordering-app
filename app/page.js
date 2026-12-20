import Image from 'next/image';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG, SITE_URL } from '@/lib/siteConfig';
import { compareCategories, getCategoryTint } from '@/lib/uiHelpers';
import BrandHeader from '@/components/BrandHeader';
import PublicFooter from '@/components/PublicFooter';
import CupPlaceholder from '@/components/CupPlaceholder';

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
 * Public landing page with hero, popular items, hours/address cards, and CafeOrCoffeeShop JSON-LD.
 */
export default async function HomePage() {
  const { data: activeItems } = await supabaseAdmin
    .from('menu_items')
    .select('id, name, category, description, price, image_url')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  const popularItems = [...(activeItems ?? [])]
    .sort((a, b) => compareCategories(a.category || '', b.category || ''))
    .slice(0, 3);

  const heroItem = (popularItems ?? []).find((item) => Boolean(item.image_url));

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
    <div className="flex min-h-dvh flex-col bg-coffee-pattern">
      <BrandHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="grid items-center gap-10 rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-10 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-flex items-center rounded-full bg-[var(--tint-peach)] px-4 py-1.5 text-sm font-medium text-[var(--text-espresso)]">
              {SITE_CONFIG.cuisine}
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-[var(--text-espresso)] sm:text-5xl">
              Brew &amp; Bite{' '}
              <span className="text-[var(--accent-caramel)]">Café</span>
            </h1>
            <p className="mt-4 text-lg text-[var(--text-muted)]">
              {SITE_CONFIG.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <div className="relative inline-flex items-center">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 32"
                  fill="none"
                  className="mr-2 hidden h-7 w-12 text-[var(--accent-caramel)] sm:block"
                >
                  <path
                    d="M4 22 C18 6, 36 6, 54 16"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M47 10 L56 16 L48 22"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <Link
                  href="/menu"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--accent-caramel)] px-7 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                >
                  Order now
                </Link>
              </div>

              <Link
                href="/track"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[var(--border-warm)] bg-[var(--bg-cream)] px-6 py-3 text-base font-semibold text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
              >
                Track order
              </Link>
            </div>
          </div>

          {/* Hero visual on soft pastel circle with Fresh today sticker */}
          <div className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[var(--tint-peach)]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-5 rounded-full bg-[var(--tint-sand)]"
            />

            <span className="absolute right-0 top-2 z-10 rotate-12 rounded-full border-2 border-white bg-[var(--accent-caramel)] px-3.5 py-2 text-sm font-bold text-white shadow-md">
              Fresh today
            </span>

            {heroItem?.image_url ? (
              <Image
                src={heroItem.image_url}
                alt={
                  heroItem.description
                    ? `${heroItem.name}, ${heroItem.description}`
                    : heroItem.name
                }
                width={220}
                height={220}
                priority
                className="relative z-[1] h-48 w-48 rounded-full object-cover shadow-md sm:h-52 sm:w-52"
              />
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 120 120"
                fill="none"
                className="relative z-[1] h-40 w-40 text-[var(--accent-caramel)]"
              >
                <ellipse cx="60" cy="96" rx="36" ry="8" fill="#E8DDD1" />
                <path
                  d="M34 44h44v34a20 20 0 0 1-20 20h-4a20 20 0 0 1-20-20V44Z"
                  fill="#FFFFFF"
                  stroke="#2B1B12"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <path
                  d="M78 50h8a10 10 0 0 1 0 20h-8"
                  stroke="#2B1B12"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M42 54h28v10a14 14 0 0 1-28 0V54Z"
                  fill="#8B5E3C"
                  opacity="0.25"
                />
                <path
                  d="M46 28c0-5 5-5 5-10M58 26c0-5 5-5 5-10M70 28c0-5 5-5 5-10"
                  stroke="#8B5E3C"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
        </section>

        {/* Popular items — single-level cards, no nested inner cards */}
        {popularItems && popularItems.length > 0 && (
          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-[var(--text-espresso)]">
                Popular items
              </h2>
              <Link
                href="/menu"
                className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--accent-caramel)] no-underline hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
              >
                See full menu
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {popularItems.map((item) => {
                const tint = getCategoryTint(item.category);
                const altText = item.description
                  ? `${item.name}, ${item.description}`
                  : item.name;
                return (
                  <article key={item.id} className="flex flex-col">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px]">
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={altText}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          loading="lazy"
                          className="object-cover"
                        />
                      ) : (
                        <CupPlaceholder tintClass={tint} />
                      )}
                    </div>
                    <div className="mt-3 flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-sm font-medium text-[var(--text-muted)]">
                          {item.category}
                        </p>
                        <h3 className="mt-0.5 text-lg font-bold text-[var(--text-espresso)]">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="mt-1 text-base text-[var(--text-muted)]">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-lg font-bold text-[var(--text-espresso)]">
                          ₹{Number(item.price).toFixed(2)}
                        </span>
                        <Link
                          href="/menu"
                          className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-4 text-sm font-semibold text-[var(--text-espresso)] transition hover:bg-[var(--accent-caramel)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                        >
                          Order
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Opening hours & address */}
        <section className="mt-12 grid gap-5 sm:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
            <h2 className="text-xl font-bold text-[var(--text-espresso)]">
              Opening Hours
            </h2>
            <p className="mt-2 text-base text-[var(--text-muted)]">
              {SITE_CONFIG.openingHoursDisplay}
            </p>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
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
