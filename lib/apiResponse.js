/**
 * Returns a JSON error response with the shape `{ error: message }` and the given HTTP status.
 */
export function errorResponse(message, status = 400) {
  return Response.json({ error: message }, { status });
}

/**
 * Returns a 400 Bad Request JSON error response.
 */
export function badRequest(message) {
  return errorResponse(message, 400);
}

/**
 * Returns a 500 Internal Server Error JSON response without leaking internal details.
 */
export function serverError(message = 'Internal server error') {
  return errorResponse(message, 500);
}
