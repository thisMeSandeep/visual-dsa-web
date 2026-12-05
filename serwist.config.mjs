// @ts-check
/**
 * `serwist build` (after `next build`): bundles src/sw/sw.ts to out/sw.js with esbuild and fills
 * in its precache list from the static export (docs/tech-stack.md §14). Everything a visitor can
 * load is precached, about 2 MB compressed; share images (only for link previews), dev pages,
 * the large app icons and crawler files are not.
 *
 * @type {import('@serwist/cli').BuildOptions}
 */
const config = {
  swSrc: 'src/sw/sw.ts',
  swDest: 'out/sw.js',
  globDirectory: 'out',
  globPatterns: ['**/*.{html,txt,js,css,woff2,png,ico,webmanifest}'],
  globIgnores: [
    'sw.js',
    'og/**',
    'dev/**',
    'dev.*',
    'icons/**',
    'icon.png',
    'apple-icon.png',
    'robots.txt',
  ],
  // Next's hashed files never change under one name, so they need no revision of their own.
  dontCacheBustURLsMatching: /^_next\/static\//,
};

export default config;
