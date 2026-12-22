import Image from 'next/image';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG } from '@/lib/siteConfig';
import {
  compareCategories,
  getCategoryTint,
  slugifyCategory,
} from '@/lib/uiHelpers';
import BrandHeader from '@/components/BrandHeader';
import CategoryIndex from '@/components/CategoryIndex';
import AddToCartButton from '@/components/AddToCartButton';
import FloatingCartButton from '@/components/FloatingCartButton';
import RecentOrders from '@/components/RecentOrders';
import PublicFooter from '@/components/PublicFooter';
import CupPlaceholder from '@/components/CupPlaceholder';
import FestiveDivider from '@/components/FestiveDivider';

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
 * Server-rendered café menu board with sticky left category index and menu-board rows.
 */
export default async function MenuPage() {
  const { data: menuItems, error } = await supabaseAdmin
    .from('menu_items')
    .select('id, name, category, description, price, image_url')
    .eq('is_active', true)
    .order('name', { ascending: true });

  const grouped = new Map();
  for (const item of menuItems ?? []) {
    const category = item.category || 'Other';
    if (!grouped.has(category)) {
      grouped.set(category, []);
    }
    grouped.get(category).push(item);
  }

  const categories = [...grouped.keys()].sort(compareCategories);

  return (
    <div className="flex min-h-dvh flex-col">
      <BrandHeader primaryLink="home" />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-[var(--text-espresso)] sm:text-4xl">
            Our <span className="text-[var(--accent-caramel)]">Menu</span>
          </h1>
          <p className="mt-1.5 text-base text-[var(--text-muted)]">
            Choose pickup or local delivery at checkout.
          </p>
        </div>

        <RecentOrders />

        {error ? (
          <p
            role="alert"
            className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-5 text-base text-red-800"
          >
            Unable to load the menu right now. Please try again shortly.
          </p>
        ) : categories.length === 0 ? (
          <p className="py-12 text-center text-base text-[var(--text-muted)]">
            No menu items are available right now.
          </p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:items-start">
            <CategoryIndex categories={categories} />

            <div className="min-w-0">
              {categories.map((category, categoryIndex) => {
                const items = grouped.get(category) ?? [];
                const tint = getCategoryTint(category);
                return (
                  <div key={category}>
                    {categoryIndex > 0 && <FestiveDivider />}

                    <section
                      id={slugifyCategory(category)}
                      className="scroll-mt-6"
                    >
                      <h2 className="mb-5 text-2xl font-bold text-[var(--text-espresso)]">
                        {category}
                      </h2>

                      <div className="grid grid-cols-1 gap-x-8 gap-y-5 xl:grid-cols-2">
                        {items.map((item, itemIndex) => {
                          const isFeatured = itemIndex === 0;
                          const isBelowFold =
                            categoryIndex > 0 || itemIndex >= 4;
                          const altText = item.description
                            ? `${item.name}, ${item.description}`
                            : item.name;

                          return (
                            <article
                              key={item.id}
                              className={`flex items-center gap-3 border-b border-[var(--border-warm)] pb-5 sm:gap-4 ${
                                isFeatured ? 'xl:col-span-2' : ''
                              }`}
                            >
                              <div
                                className={`relative shrink-0 overflow-hidden rounded-full ${
                                  isFeatured
                                    ? 'h-16 w-16 sm:h-20 sm:w-20'
                                    : 'h-14 w-14'
                                }`}
                              >
                                {item.image_url ? (
                                  <Image
                                    src={item.image_url}
                                    alt={altText}
                                    fill
                                    sizes={
                                      isFeatured
                                        ? '(max-width: 640px) 64px, 80px'
                                        : '56px'
                                    }
                                    loading={isBelowFold ? 'lazy' : undefined}
                                    className="object-cover"
                                  />
                                ) : (
                                  <CupPlaceholder
                                    tintClass={tint}
                                    sizeClass="h-full w-full rounded-full"
                                  />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-baseline gap-2">
                                  <h3
                                    className={`line-clamp-2 font-bold text-[var(--text-espresso)] ${
                                      isFeatured ? 'text-xl' : 'text-lg'
                                    }`}
                                  >
                                    {item.name}
                                  </h3>
                                  <span
                                    aria-hidden="true"
                                    className="hidden min-w-6 flex-1 border-b-2 border-dotted border-[var(--border-warm)] sm:block"
                                  />
                                  <span className="shrink-0 text-base font-bold text-[var(--text-espresso)]">
                                    ₹{Number(item.price).toFixed(2)}
                                  </span>
                                </div>
                                {item.description && (
                                  <p className="mt-0.5 line-clamp-2 text-base text-[var(--text-muted)]">
                                    {item.description}
                                  </p>
                                )}
                              </div>

                              <div className="shrink-0">
                                <AddToCartButton
                                  item={{
                                    menuItemId: item.id,
                                    name: item.name,
                                    price: Number(item.price),
                                  }}
                                />
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <FloatingCartButton />
      </main>

      <PublicFooter />
    </div>
  );
}
