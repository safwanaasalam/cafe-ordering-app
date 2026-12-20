import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

/**
 * Creates an Error instance with an HTTP `status` property.
 */
function createHttpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

/**
 * Verifies the current request has an authenticated user whose profile role
 * is included in `allowedRoles`, returning `{ user, role }`.
 * Throws a 401 error if unauthenticated or a 403 error if unauthorized.
 */
export async function requireRole(allowedRoles) {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Ignored when called from a Server Component where cookies cannot be modified.
          }
        },
      },
    }
  );

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw createHttpError('Unauthorized', 401);
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || !profile || !allowedRoles.includes(profile.role)) {
    throw createHttpError('Forbidden', 403);
  }

  return { user, role: profile.role };
}
