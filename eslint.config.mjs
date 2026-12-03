import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

/*
 * Architecture rules (docs/tech-stack.md §12), ported from the mobile app's config and extended
 * for the web. In flat config a later entry's options for a rule REPLACE an earlier entry's, so
 * every no-restricted-imports entry is built by `restrictImports`, which always includes the
 * app-wide restrictions; an exception (a file allowed one package) re-states its folder's rules.
 * The same goes for no-restricted-syntax: see `syntaxRules`.
 */

/* ------------------------------------------------------------------------------------------------
 * Import boundaries
 * ---------------------------------------------------------------------------------------------- */

/** Matches an import of one of our `src/` folders, via the `@/` alias or a relative `../` path. */
const srcFolder = (folders) => `^(?:@/|(?:\\.\\./)+)(?:${folders.join('|')})(?:/|$)`;
const noImportOf = (folders, message) => ({ regex: srcFolder(folders), message });

/**
 * Packages only one place may import. Keyed, so an exception can lift one. Anchored regexes, not
 * gitignore-style groups, which would also match a relative `./motion`.
 */
const APP_WIDE = {
  idbKeyval: {
    regex: '^(?:idb-keyval|idb)(?:/|$)',
    message: 'IndexedDB is reached only through src/stores/storage.ts (docs/tech-stack.md §9).',
  },
  phosphor: {
    regex: '^@phosphor-icons/',
    message: 'Import icons from src/components/icons.ts, the one icon registry.',
  },
  motion: {
    regex: '^(?:motion|framer-motion)(?:/|$)',
    message: 'Animation (motion) belongs in src/viz and src/components only.',
  },
};

/** `no-restricted-imports` for `files`: the app-wide restrictions (minus `allow`) plus `patterns`. */
const restrictImports = (files, patterns = [], allow = []) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          ...Object.entries(APP_WIDE)
            .filter(([key]) => !allow.includes(key))
            .map(([, pattern]) => pattern),
          ...patterns,
        ],
      },
    ],
  },
});

const UI_RUNTIME = '^(?:react|react-dom|next|zustand)(?:/|$)';

/** Each folder's own rules, on top of the app-wide ones. */
const FOLDERS = {
  engine: [
    { regex: UI_RUNTIME, message: 'src/engine is pure TypeScript: no React, Next.js or stores.' },
    noImportOf(
      ['app', 'screens', 'components', 'viz', 'content', 'stores', 'theme', 'hooks', 'utils'],
      'src/engine may only import src/config.',
    ),
  ],
  leaf: [
    {
      regex: '^(?:@/|\\.\\./)',
      message: 'src/config and src/theme are leaf modules: they import nothing from the app.',
    },
  ],
  content: [
    noImportOf(
      ['app', 'screens', 'components', 'viz', 'stores', 'theme', 'hooks'],
      'src/content is data: it may import engine types and config, never UI.',
    ),
  ],
  stores: [
    noImportOf(
      ['app', 'screens', 'components', 'viz', 'theme'],
      'src/stores holds state only, never UI.',
    ),
  ],
  hooks: [
    noImportOf(
      ['app', 'screens', 'components', 'theme'],
      'src/hooks hold logic: no routes, screens, components or theme.',
    ),
  ],
  utils: [
    noImportOf(
      ['app', 'screens', 'components', 'viz', 'stores', 'hooks', 'theme', 'content'],
      'src/utils are plain helpers: they may import only src/config and src/engine.',
    ),
  ],
  viz: [
    noImportOf(
      ['app', 'screens', 'content'],
      'src/viz receives scenes as props and never imports content or screens.',
    ),
  ],
  components: [noImportOf(['app', 'screens'], 'Shared components never import routes or screens.')],
  screens: [noImportOf(['app'], 'Screens never import route files.')],
  app: [
    noImportOf(
      ['engine', 'viz', 'stores', 'hooks'],
      'Route files only read params and render a screen from src/screens (docs/tech-stack.md §1).',
    ),
  ],
};

const boundaries = [
  restrictImports(['src/**/*.{ts,tsx}', 'scripts/**/*.ts']),
  restrictImports(['src/engine/**'], FOLDERS.engine),
  // Leaf modules; their tests may check them against config.
  {
    ...restrictImports(['src/config/**', 'src/theme/**'], FOLDERS.leaf),
    ignores: ['src/**/*.test.{ts,tsx}'],
  },
  restrictImports(['src/content/**'], FOLDERS.content),
  restrictImports(['src/stores/**'], FOLDERS.stores),
  restrictImports(['src/hooks/**'], FOLDERS.hooks),
  restrictImports(['src/utils/**'], FOLDERS.utils),
  restrictImports(['src/viz/**'], FOLDERS.viz, ['motion']),
  restrictImports(['src/components/**'], FOLDERS.components, ['motion']),
  restrictImports(['src/screens/**'], FOLDERS.screens),
  restrictImports(['src/app/**'], FOLDERS.app),
  // The one owner of each restricted package.
  restrictImports(['src/stores/storage.ts'], FOLDERS.stores, ['idbKeyval']),
  restrictImports(['src/components/icons.ts'], FOLDERS.components, ['motion', 'phosphor']),
];

/* ------------------------------------------------------------------------------------------------
 * Browser storage: only src/stores/storage.ts (docs/tech-stack.md §9.2)
 * ---------------------------------------------------------------------------------------------- */

const STORAGE_MESSAGE =
  'Browser storage is reached only through src/stores/storage.ts (docs/tech-stack.md §9.2).';
const STORAGE_GLOBALS = ['localStorage', 'sessionStorage', 'indexedDB'];

const storageOnlyInAdapter = {
  files: ['src/**/*.{ts,tsx}'],
  // The theme script reads the saved theme before first paint, before any store exists. Tests set
  // up saved data directly.
  ignores: ['src/stores/storage.ts', 'src/theme/theme-script.ts', 'src/**/*.test.{ts,tsx}'],
  rules: {
    'no-restricted-globals': [
      'error',
      ...STORAGE_GLOBALS.map((name) => ({ name, message: STORAGE_MESSAGE })),
    ],
    'no-restricted-properties': [
      'error',
      ...['window', 'globalThis', 'self'].flatMap((object) =>
        STORAGE_GLOBALS.map((property) => ({ object, property, message: STORAGE_MESSAGE })),
      ),
    ],
  },
};

/* ------------------------------------------------------------------------------------------------
 * Strings: no colour literals, arbitrary Tailwind values or Tailwind's default palette
 * ---------------------------------------------------------------------------------------------- */

const HEX_COLOR = '/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/';
const FN_COLOR = '/(rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|hwb)\\(/';
const ARBITRARY_CLASS = '/[a-z0-9]-\\[[^\\]]+\\]/';
/**
 * Tailwind's default palette (bg-red-500, text-white, border-black…). tokens.css can't reset it
 * without also removing our theme colours, so lint keeps it out instead.
 */
const DEFAULT_PALETTE_CLASS =
  '/(^|\\s|:)(bg|text|border(-[trblxy])?|ring|outline|fill|stroke|divide|decoration|shadow|accent|caret|placeholder|from|via|to)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}(\\/[0-9]+)?($|\\s)|(^|\\s|:)(bg|text|border|fill|stroke)-(white|black)($|\\s)/';

/** The same check on plain strings and on the text parts of template strings. */
const onStrings = (pattern, message) => [
  { selector: `Literal[value=${pattern}]`, message },
  { selector: `TemplateElement[value.raw=${pattern}]`, message },
];

const colorLiterals = [HEX_COLOR, FN_COLOR].flatMap((pattern) =>
  onStrings(pattern, 'No colour literals: add a token to src/theme/tokens.css and use it.'),
);
const arbitraryClasses = onStrings(
  ARBITRARY_CLASS,
  'No arbitrary Tailwind values like bg-[#fff] or p-[13px]: use a token class.',
);
const defaultPalette = onStrings(
  DEFAULT_PALETTE_CLASS,
  'No Tailwind default colours (bg-red-500, text-white): use our tokens, e.g. bg-primary.',
);

/** src/app holds Next.js route files only; anything else goes in src/screens or src/components. */
const notARouteFile = {
  selector: 'Program',
  message:
    'src/app holds Next.js route files only (page, layout, sitemap…). Put screens in src/screens and components in src/components.',
};
const ROUTE_FILE_NAMES = [
  'layout',
  'page',
  'loading',
  'error',
  'global-error',
  'not-found',
  'global-not-found',
  'template',
  'default',
  'route',
  'sitemap',
  'robots',
  'manifest',
  'icon',
  'apple-icon',
  'opengraph-image',
  'twitter-image',
];

/**
 * Where concrete values belong: config, tokens, lesson data, tests, test fixtures and dev showcase
 * sample data. Exempt from the number rules below.
 */
const VALUE_FILES = [
  'src/config/**',
  'src/theme/**',
  'src/content/**',
  'src/screens/dev/**',
  'src/**/*.test.{ts,tsx}',
  'src/**/*.fixture.ts',
  // Line-drawing coordinates are drawing data, like glyph paths (Step 1.3).
  'src/components/topic-art/drawings.tsx',
];

/**
 * Named numbers outside config. no-magic-numbers allows `const DELAY_MS = 300` and `(gap = 12)`,
 * which would let tunable values settle in any file. Values other than -1, 0, 1 and 2 go in
 * src/config. A number that defines an algorithm stays where it is, with an eslint-disable
 * comment that says so.
 */
const BIG_NUMBER = '/^(?:[3-9]|[1-9][0-9]+|[0-9]*\\.[0-9]+|0[xXoObB])/';
const NUMBER_MESSAGE =
  'Tunable numbers live in src/config (CLAUDE.md, rule 6). If this number defines an algorithm, keep it and add an eslint-disable comment saying so.';
const namedNumbers = [
  `VariableDeclarator > Literal.init[raw=${BIG_NUMBER}]`,
  `VariableDeclarator > UnaryExpression.init > Literal[raw=${BIG_NUMBER}]`,
  `AssignmentPattern > Literal.right[raw=${BIG_NUMBER}]`,
  `PropertyDefinition > Literal.value[raw=${BIG_NUMBER}]`,
].map((selector) => ({ selector, message: NUMBER_MESSAGE }));

/** One `no-restricted-syntax` entry per area, each listing every check that applies there. */
const syntaxRules = [
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...colorLiterals,
        ...arbitraryClasses,
        ...defaultPalette,
        ...namedNumbers,
      ],
    },
  },
  {
    files: VALUE_FILES,
    rules: {
      'no-restricted-syntax': ['error', ...colorLiterals, ...arbitraryClasses, ...defaultPalette],
    },
  },
  {
    // The token files are the one place colours are written down.
    files: ['src/theme/**'],
    rules: { 'no-restricted-syntax': ['error', ...arbitraryClasses, ...defaultPalette] },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    ignores: ROUTE_FILE_NAMES.map((name) => `src/app/**/${name}.{ts,tsx}`),
    rules: {
      'no-restricted-syntax': [
        'error',
        notARouteFile,
        ...colorLiterals,
        ...arbitraryClasses,
        ...defaultPalette,
        ...namedNumbers,
      ],
    },
  },
];

/* ------------------------------------------------------------------------------------------------
 * Numbers: tunable values live in src/config
 * ---------------------------------------------------------------------------------------------- */

const magicNumbers = [
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-magic-numbers': 'off',
      '@typescript-eslint/no-magic-numbers': [
        'error',
        {
          ignore: [-1, 0, 1, 2],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          ignoreEnums: true,
          ignoreNumericLiteralTypes: true,
          ignoreReadonlyClassProperties: true,
          ignoreTypeIndexes: true,
          detectObjects: true,
        },
      ],
    },
  },
  { files: VALUE_FILES, rules: { '@typescript-eslint/no-magic-numbers': 'off' } },
];

/* ------------------------------------------------------------------------------------------------
 * General
 * ---------------------------------------------------------------------------------------------- */

const general = {
  rules: {
    // A leading underscore marks a value left unused on purpose.
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
        ignoreRestSiblings: true,
      },
    ],
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Turns off any rule that would fight Prettier's formatting.
  prettier,
  general,
  ...boundaries,
  storageOnlyInAdapter,
  ...syntaxRules,
  ...magicNumbers,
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
