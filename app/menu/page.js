import Image from 'next/image';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG } from '@/lib/siteConfig';
import {
  compareCategories,
  getCategoryTint,
  slugifyCategory,
} from '@/lib/uiHelpers';
import BrandHeader from '@/components/BrandHeader';
import CategoryPills from '@/components/CategoryPills';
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

  // Order categories: Hot Beverages, Cold Beverages, Snacks, Desserts, then unknown last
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
      <BrandHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-[var(--text-espresso)] sm:text-4xl">
            Our <span className="text-[var(--accent-caramel)]">Menu</span>
          </h1>
          <p className="mt-1.5 text-base text-[var(--text-muted)]">
            Choose pickup or local delivery at checkout.
          </p>
        </div>

        <CategoryPills categories={categories} />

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
          <div className="space-y-12">
            {categories.map((category, categoryIndex) => {
              const items = grouped.get(category) ?? [];
              const tint = getCategoryTint(category);
              return (
                <section
                  key={category}
                  id={slugifyCategory(category)}
                  className="scroll-mt-6"
                >
                  <h2 className="mb-5 text-2xl font-bold text-[var(--text-espresso)]">
                    {category}
                  </h2>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4 sm:gap-x-6">
                    {items.map((item, itemIndex) => {
                      const isBelowFold = categoryIndex > 0 || itemIndex >= 4;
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
                                sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                loading={isBelowFold ? 'lazy' : undefined}
                                className="object-cover"
                              />
                            ) : (
                              <CupPlaceholder tintClass={tint} />
                            )}

                            <div className="absolute bottom-2.5 right-2.5 z-10">
                              <AddToCartButton
                                item={{
                                  menuItemId: item.id,
                                  name: item.name,
                                  price: Number(item.price),
                                }}
                              />
                            </div>
                          </div>

                          <div className="mt-3">
                            <h3 className="text-lg font-bold leading-snug text-[var(--text-espresso)]">
                              {item.name}
                            </h3>
                            {item.description && (
                              <p className="mt-0.5 line-clamp-2 text-base text-[var(--text-muted)]">
                                {item.description}
                              </p>
                            )}
                            <p className="mt-1 text-base font-bold text-[var(--text-espresso)]">
                              ₹{Number(item.price).toFixed(2)}
                            </p>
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
