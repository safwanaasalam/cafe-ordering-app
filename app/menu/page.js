import Image from 'next/image';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { CAFE_NAME, SITE_CONFIG } from '@/lib/siteConfig';
import AddToCartButton from '@/components/AddToCartButton';
import FloatingCartButton from '@/components/FloatingCartButton';
import RecentOrders from '@/components/RecentOrders';
import PublicFooter from '@/components/PublicFooter';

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

  let renderedCount = 0;

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-stone-200 bg-white/70">
        <div className="mx-auto flex w-full max-w-2xl items-end justify-between gap-4 px-4 py-4">
          <div>
            <Link
              href="/"
              className="text-sm font-medium text-amber-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              {CAFE_NAME}
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-stone-900">Our Menu</h1>
          </div>
          <nav aria-label="Menu navigation" className="flex gap-4 text-sm">
            <Link
              href="/track"
              className="font-medium text-stone-800 underline hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Track order
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-6">
        <RecentOrders />

        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load the menu right now. Please try again shortly.
          </p>
        ) : grouped.size === 0 ? (
          <p className="rounded-lg border border-stone-200 bg-white p-6 text-center text-sm text-stone-600">
            No menu items are available right now.
          </p>
        ) : (
          <div className="space-y-8">
            {[...grouped.entries()].map(([category, items]) => (
              <section key={category}>
                <h2 className="mb-3 text-lg font-semibold text-stone-800">
                  {category}
                </h2>
                <div className="space-y-3">
                  {items.map((item) => {
                    const isBelowFold = renderedCount >= 3;
                    renderedCount += 1;
                    const altText = item.description
                      ? `${item.name}, ${item.description}`
                      : item.name;

                    return (
                      <article
                        key={item.id}
                        className="flex items-start justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
                      >
                        {item.image_url && (
                          <Image
                            src={item.image_url}
                            alt={altText}
                            width={80}
                            height={80}
                            loading={isBelowFold ? 'lazy' : undefined}
                            className="h-20 w-20 shrink-0 rounded-lg object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-medium text-stone-900">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-sm text-stone-600">
                              {item.description}
                            </p>
                          )}
                          <p className="mt-2 text-sm font-semibold text-stone-900">
                            ₹{Number(item.price).toFixed(2)}
                          </p>
                        </div>
                        <AddToCartButton
                          item={{
                            menuItemId: item.id,
                            name: item.name,
                            price: Number(item.price),
                          }}
                        />
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        <FloatingCartButton />
      </main>

      <PublicFooter />
    </div>
  );
}
