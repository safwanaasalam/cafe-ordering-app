import Image from 'next/image';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { getCategoryTint, slugifyCategory } from '@/lib/uiHelpers';
import BrandHeader from '@/components/BrandHeader';
import AddToCartButton from '@/components/AddToCartButton';
import FloatingCartButton from '@/components/FloatingCartButton';
import RecentOrders from '@/components/RecentOrders';
import PublicFooter from '@/components/PublicFooter';
import CupPlaceholder from '@/components/CupPlaceholder';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Menu',
  description: `Explore fresh coffee, snacks, and desserts at ${SITE_CONFIG.name}. Order online for pickup or delivery in Kalamassery, Kochi.`,
  alternates: {
    canonical: '/menu',
  },
  openGraph: {
    title: `Menu | ${SITE_CONFIG.name}`,
    description: `Explore fresh coffee, snacks, and desserts at ${SITE_CONFIG.name}.`,
    url: '/menu',
  },
};

/**
 * Server-rendered menu page fetching active items grouped by category.
 */
export default async function MenuPage() {
  const { data: menuItems, error } = await supabaseAdmin
    .from('menu_items')
    .select('id, name, category, description, price, image_url')
    .eq('is_active', true)
    .order('category', { ascending: true })
    .order('name', { ascending: true });

  const grouped = new Map();
  for (const item of menuItems ?? []) {
    const category = item.category || 'Other';
    if (!grouped.has(category)) {
      grouped.set(category, []);
    }
    grouped.get(category).push(item);
  }

  const categories = [...grouped.keys()];
  let renderedCount = 0;

  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-8">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-[var(--text-espresso)] sm:text-4xl">
            Our <span className="text-[var(--accent-caramel)]">Menu</span>
          </h1>
          <p className="mt-2 text-base text-[var(--text-muted)]">
            Choose pickup or local delivery at checkout.
          </p>
        </div>

        {/* Category quick-jump pills */}
        {categories.length > 0 && (
          <nav
            aria-label="Menu categories"
            className="mb-8 flex flex-wrap gap-2.5"
          >
            {categories.map((category) => (
              <a
                key={category}
                href={`#${slugifyCategory(category)}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-5 text-base font-semibold text-[var(--text-espresso)] shadow-xs transition hover:bg-[var(--accent-caramel)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
              >
                {category}
              </a>
            ))}
          </nav>
        )}

        <RecentOrders />

        {error ? (
          <p
            role="alert"
            className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-5 text-base text-red-800"
          >
            Unable to load the menu right now. Please try again shortly.
          </p>
        ) : grouped.size === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-8 text-center text-base text-[var(--text-muted)]">
            No menu items are available right now.
          </p>
        ) : (
          <div className="space-y-10">
            {[...grouped.entries()].map(([category, items]) => {
              const tint = getCategoryTint(category);
              return (
                <section
                  key={category}
                  id={slugifyCategory(category)}
                  className="scroll-mt-6"
                >
                  <h2 className="mb-4 text-2xl font-bold text-[var(--text-espresso)]">
                    {category}
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {items.map((item) => {
                      const isBelowFold = renderedCount >= 3;
                      renderedCount += 1;
                      const altText = item.description
                        ? `${item.name}, ${item.description}`
                        : item.name;

                      return (
                        <article
                          key={item.id}
                          className={`${tint} flex items-center justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--border-warm)] p-4 shadow-[var(--shadow-card)]`}
                        >
                          {item.image_url ? (
                            <Image
                              src={item.image_url}
                              alt={altText}
                              width={96}
                              height={96}
                              loading={isBelowFold ? 'lazy' : undefined}
                              className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                            />
                          ) : (
                            <CupPlaceholder
                              tintClass="bg-white/80"
                              sizeClass="h-24 w-24"
                            />
                          )}

                          <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-bold text-[var(--text-espresso)]">
                              {item.name}
                            </h3>
                            {item.description && (
                              <p className="mt-1 text-base text-[var(--text-muted)]">
                                {item.description}
                              </p>
                            )}
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-lg font-bold text-[var(--text-espresso)]">
                                ₹{Number(item.price).toFixed(2)}
                              </span>
                              <AddToCartButton
                                item={{
                                  menuItemId: item.id,
                                  name: item.name,
                                  price: Number(item.price),
                                }}
                              />
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <FloatingCartButton />
      </main>

      <PublicFooter />
    </div>
  );
}
