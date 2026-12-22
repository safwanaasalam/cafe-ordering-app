'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabaseBrowser';
import { SITE_CONFIG } from '@/lib/siteConfig';

/**
 * Client login form using email/password authentication and role-based redirect.
 */
export default function LoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      const res = await fetch('/api/me');
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Unable to verify staff role');
        setLoading(false);
        return;
      }

      if (data.role === 'admin') {
        router.push('/admin');
        router.refresh();
      } else if (data.role === 'delivery') {
        router.push('/delivery');
        router.refresh();
      } else {
        setError('Your account does not have an assigned staff role');
        setLoading(false);
      }
    } catch {
      setError('Something went wrong while signing in. Please try again.');
      setLoading(false);
    }
  }

  return (
    <main className="cafe-staff-login flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-7 shadow-[var(--shadow-card)]">
        <p className="text-sm font-semibold text-[var(--accent-caramel)]">
          {SITE_CONFIG.name}
        </p>
        <h1 className="mt-1 mb-5 text-3xl font-extrabold text-[var(--text-espresso)]">
          Staff Login
        </h1>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-base text-red-800"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[48px] w-full rounded-full bg-[var(--accent-caramel)] px-6 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
