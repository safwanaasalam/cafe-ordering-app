import { TRANSITIONS } from '@/lib/orderRules';
import { badRequest, errorResponse } from '@/lib/apiResponse';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Returns true if `value` is a valid UUID string.
 */
export function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

/**
 * Returns true if `status` is one of the known order statuses in TRANSITIONS.
 */
export function isKnownStatus(status) {
  return typeof status === 'string' && Object.hasOwn(TRANSITIONS, status);
}

/**
 * Converts 401/403 errors thrown by requireRole into JSON responses, or returns null.
 */
export function handleAuthError(error) {
  if (error?.status === 401 || error?.status === 403) {
    return errorResponse(error.message, error.status);
  }
  return null;
}

/**
 * Safely parses a JSON request body, returning `{ data }` or `{ errorResponse }`.
 */
export async function parseJsonBody(request) {
  try {
    const data = await request.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { errorResponse: badRequest('Invalid JSON body') };
    }
    return { data };
  } catch {
    return { errorResponse: badRequest('Invalid JSON body') };
  }
}
