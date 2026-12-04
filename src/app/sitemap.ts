import type { MetadataRoute } from 'next';

import { absoluteUrl, sitemapPaths } from '@/content/seo';

// Written to out/sitemap.xml at build time (static export).
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths().map((path) => ({ url: absoluteUrl(path) }));
}
