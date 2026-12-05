import type { MetadataRoute } from 'next';

import { config } from '@/config';
import { colorValue } from '@/theme/token-values';

// Written to out/manifest.webmanifest at build time (static export).
export const dynamic = 'force-static';

const { site, pwa } = config;

/** The web app manifest (F-1108): what an installed Visual DSA is called and how it opens. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: pwa.shortName,
    description: site.description,
    id: pwa.scope,
    start_url: pwa.scope,
    scope: pwa.scope,
    display: pwa.display,
    background_color: colorValue('background', 'light'),
    theme_color: colorValue('background', 'light'),
    categories: ['education'],
    icons: pwa.icons.map(({ src, size, purpose }) => ({
      src,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose,
    })),
  };
}
