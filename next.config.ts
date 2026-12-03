import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Build to plain static files in out/: no server at run time (docs/tech-stack.md §1).
  output: 'export',

  // Static export doesn't support these yet, and create-next-app turns them on by default
  // (node_modules/next/dist/docs/app/guides/static-exports.md, "With Cache Components").
  cacheComponents: false,
  partialPrefetching: false,

  // No image optimisation server in a static export.
  images: { unoptimized: true },

  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
