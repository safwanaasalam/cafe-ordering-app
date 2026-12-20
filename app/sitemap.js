import { SITE_URL } from '@/lib/siteConfig';

/**
 * Generates sitemap.xml listing only public, indexable pages.
 */
export default function sitemap() {
  const lastModified = new Date();

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/menu`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/track`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}
