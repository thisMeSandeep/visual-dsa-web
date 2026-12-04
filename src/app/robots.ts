import type { MetadataRoute } from 'next';

import { absoluteUrl } from '@/content/seo';

// Written to out/robots.txt at build time (static export).
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/dev/' },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
