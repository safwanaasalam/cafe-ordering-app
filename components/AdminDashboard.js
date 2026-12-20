'use client';

import { useState } from 'react';
import { CAFE_NAME } from '@/lib/siteConfig';
import LogoutButton from '@/components/LogoutButton';
import AdminOrdersTab from '@/components/AdminOrdersTab';
import AdminMenuTab from '@/components/AdminMenuTab';

/**
 * Admin dashboard shell with Orders and Menu tabs.
 */
export default function AdminDashboard({ staffName }) {
  const [activeTab, setActiveTab] = useState('orders');

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <p className="text-sm font-medium text-amber-700">{CAFE_NAME}</p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">Admin area</h1>
          <p className="text-sm text-stone-600">Signed in as {staffName}</p>
        </div>
        <LogoutButton />
      </header>

      <div className="mb-6 flex gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'orders', label: 'Orders' },
          { id: 'menu', label: 'Menu' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'bg-stone-900 text-white'
                : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'orders' ? <AdminOrdersTab /> : <AdminMenuTab />}
    </main>
  );
}
