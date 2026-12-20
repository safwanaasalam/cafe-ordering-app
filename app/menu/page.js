import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { CAFE_NAME } from '@/lib/siteConfig';
import AddToCartButton from '@/components/AddToCartButton';
import FloatingCartButton from '@/components/FloatingCartButton';
import RecentOrders from '@/components/RecentOrders';

export const dynamic = 'force-dynamic';

/**
 * Server-rendered menu page fetching active items grouped by category.
 */
export default async function MenuPage() {
  const { data: menuItems, error } = await supabaseAdmin
    .from('menu_items')
    .select('id, name, category, description, price')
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

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-24 pt-6">
      <header className="mb-6 flex items-end justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <p className="text-sm font-medium text-amber-700">{CAFE_NAME}</p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">Our Menu</h1>
        </div>
        <Link
          href="/track"
          className="text-sm font-medium text-stone-800 underline hover:text-stone-950"
        >
          Track order
        </Link>
      </header>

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
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-stone-900">{item.name}</h3>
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
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <FloatingCartButton />
    </main>
  );
}
