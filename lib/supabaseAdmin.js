import 'server-only';
import { createClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase admin client using the service role key.
 * Bypasses Row Level Security — never import this in client components.
 */
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);
