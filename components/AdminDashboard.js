'use client';

import { useState } from 'react';
import { CAFE_NAME } from '@/lib/siteConfig';
import LogoutButton from '@/components/LogoutButton';
import AdminOrdersTab from '@/components/AdminOrdersTab';
import AdminMenuTab from '@/components/AdminMenuTab';

/**
 * Admin dashboard shell with Orders and Menu tabs.
 */
export default function AdminDashboard({
  staffName,
  initialOrders,
  initialMembers,
}) {
  const [activeTab, setActiveTab] = useState('orders');

  return (
    <main className="cafe-operations mx-auto w-full max-w-5xl px-4 py-8">
      <header className="cafe-operations-header mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-warm)] pb-5">
        <div>
          <p className="text-sm font-semibold text-[var(--accent-caramel)]">
            {CAFE_NAME}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[var(--text-espresso)]">
            Admin area
          </h1>
          <p className="text-base text-[var(--text-muted)]">
            Signed in as {staffName}
          </p>
        </div>
        <LogoutButton />
      </header>

      <div className="cafe-admin-tabs mb-6 inline-flex gap-2 border-b border-[var(--border-warm)]">
        {[
          { id: 'orders', label: 'Orders' },
          { id: 'menu', label: 'Menu' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[44px] rounded-full px-6 py-2 text-base font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] ${
              activeTab === tab.id
                ? 'bg-[var(--accent-caramel)] text-white'
                : 'text-[var(--text-espresso)] hover:bg-[var(--tint-sand)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'orders' ? (
        <AdminOrdersTab
          initialOrders={initialOrders}
          initialMembers={initialMembers}
        />
      ) : (
        <AdminMenuTab />
      )}
    </main>
  );
}
