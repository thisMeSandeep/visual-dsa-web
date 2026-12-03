import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

// Boundary and no-hard-coding rules arrive in Step 0.3 (docs/tech-stack.md §12).
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Last, so it turns off any rule that would fight Prettier's formatting.
  prettier,
  globalIgnores([
    // eslint-config-next's default ignores, restated because this list replaces them.
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Not our code.
    '.claude/**',
    '.agents/**',
    'docs/**',
    // Code samples shown in lessons (authored as written), and generated files.
    'src/content/topics/*/code/**',
    'src/content/generated/**',
  ]),
]);

export default eslintConfig;
