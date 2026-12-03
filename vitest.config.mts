import { defineConfig } from 'vitest/config';

export default defineConfig({
  // `@/…` imports resolve through tsconfig.json's paths.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    setupFiles: ['./vitest.setup.ts'],
    // Tests import describe/it/expect/vi from 'vitest' explicitly; no globals.
    globals: false,
    restoreMocks: true,
    // One jsdom per worker instead of per file; each file still gets fresh modules.
    pool: 'vmThreads',
  },
});
