import { SITE_URL } from '@/lib/siteConfig';

/**
 * Generates robots.txt allowing public pages and disallowing private/staff/API routes.
 */
export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/delivery',
        '/api',
        '/cart',
        '/pay',
        '/order',
        '/login',
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
