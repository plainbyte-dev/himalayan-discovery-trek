/**
 * The admin is available in development (local file editing) and in production once a
 * Keystatic Cloud project is configured. Production without Cloud would mean unauthenticated
 * "local" mode on a read-only server, so the admin and its API return 404 instead.
 */
export const keystaticEnabled =
  process.env.NODE_ENV !== "production" || Boolean(process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT);
