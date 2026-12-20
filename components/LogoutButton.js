'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabaseBrowser';

/**
 * Button that signs out the current staff user and redirects to /login.
 */
export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-5 py-2 text-base font-semibold text-[var(--text-espresso)] transition hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
    >
      {loading ? 'Signing out...' : 'Log out'}
    </button>
  );
}
