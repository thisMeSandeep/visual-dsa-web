'use client';

import { useEffect, useState, type ReactNode } from 'react';

import { AppText, type TextVariant } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { ICON_NAMES } from '@/components/icons';
import { TopicArt } from '@/components/topic-art';
import { GLYPH_NAMES, TopicGlyph } from '@/components/topic-glyph';
import { TOPICS } from '@/content/registry';
import { config, type AccentChoice, type ThemeChoice } from '@/config';
import { useSettings } from '@/stores/settings';
import {
  ACCENT_ROLES,
  accentVar,
  colorVar,
  COLOR_TOKENS,
  useVizSizes,
  type ColorToken,
} from '@/theme';

/** Colour tokens in the groups tokens.css uses. Every token appears once (checked below). */
const COLOR_GROUPS: { title: string; tokens: readonly ColorToken[] }[] = [
  {
    title: 'Neutrals',
    tokens: [
      'background',
      'surface',
      'surface-raised',
      'line',
      'line-strong',
      'line-input',
      'edge',
      'ink',
      'ink-2',
      'muted',
    ],
  },
  {
    title: 'Act (the chosen accent)',
    tokens: ['primary', 'on-primary', 'primary-soft', 'primary-track'],
  },
  {
    title: 'Look here now, correct, error',
    tokens: [
      'signal',
      'signal-ink',
      'signal-soft',
      'success',
      'success-ink',
      'success-soft',
      'danger',
      'danger-soft',
    ],
  },
  {
    title: 'Categories',
    tokens: [
      'cat-foundations',
      'cat-foundations-ink',
      'cat-linear',
      'cat-linear-ink',
      'cat-hashing',
      'cat-hashing-ink',
      'cat-trees',
      'cat-trees-ink',
      'cat-graphs',
      'cat-graphs-ink',
      'cat-algorithms',
      'cat-algorithms-ink',
    ],
  },
  {
    title: 'Modes',
    tokens: [
      'mode-sandbox',
      'mode-sandbox-ink',
      'mode-sandbox-soft',
      'mode-practice',
      'mode-practice-ink',
      'mode-practice-soft',
    ],
  },
  { title: 'Overlays and interaction', tokens: ['scrim', 'hover', 'pressed'] },
  {
    title: 'Code syntax',
    tokens: ['code-keyword', 'code-name', 'code-string', 'code-number', 'code-comment'],
  },
  {
    title: 'Growth curves, fastest first',
    tokens: ['curve-1', 'curve-2', 'curve-3', 'curve-4', 'curve-5', 'curve-6'],
  },
];

const UNGROUPED = COLOR_TOKENS.filter(
  (token) => !COLOR_GROUPS.some((group) => group.tokens.includes(token)),
);

/** Every text style, with what it's for. */
const TEXT_STYLES = [
  ['display', 'Screen titles', 'Data structures, step by step'],
  ['title', 'Quiz questions', 'What does pop() return here?'],
  ['headline', 'Card titles', 'Binary search tree'],
  ['caption', 'Lesson captions', 'Push 7: it goes on top, and top now points at it.'],
  ['body', 'Summaries, list titles', 'A stack keeps its items in the order they arrived.'],
  ['body-sm', 'Explanations, button labels', 'Continue where you left off'],
  ['label', 'Secondary lines, stat labels', '5 chapters · 12 minutes'],
  ['overline', 'Section labels', 'Linear structures'],
  ['tab', 'Tab bar labels', 'Practice'],
  ['value-xl', 'Quiz answer numbers', 'O(log n)'],
  ['value-lg', 'Canvas cell values', '42'],
  ['value', 'Stack items, stats, callouts', 'h("Sid") = 288'],
  ['code', 'Code panel', 'while (low <= high) {'],
  ['index', 'Indices, step counters', '0 1 2 3 4'],
] as const satisfies readonly (readonly [TextVariant, string, string])[];

/** Mixed widths of digit, to show the mono figures stay in columns. */
const FIGURES = ['1,111', '88,888', '4,096', '1,000,000', '70.5'] as const;

const RADII = ['rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-full'] as const;

/** Plain CSS variables from tokens.css §6 that aren't canvas sizes (those come from useVizSizes). */
const OTHER_VARS = [
  '--spacing-touch',
  '--spacing-top-bar',
  '--spacing-tab-bar',
  '--container-content',
  '--container-prose',
  '--breakpoint-sm',
  '--breakpoint-md',
  '--breakpoint-lg',
  '--breakpoint-xl',
  '--icon-xs',
  '--icon-sm',
  '--icon-md',
  '--icon-lg',
  '--glyph-size',
  '--glyph-size-sm',
  '--glyph-stroke',
  '--art-stroke',
  '--art-font',
  '--border-hairline',
  '--border-control',
  '--focus-ring-width',
  '--focus-ring-offset',
  '--layout-code-panel-wide',
  '--layout-code-panel-medium',
  '--layout-canvas-min',
] as const;

/**
 * The computed value of each CSS variable on <html>, re-read whenever the theme or accent
 * attributes change. Empty until mounted.
 */
function useRootValues(names: readonly string[]): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      const style = getComputedStyle(root);
      setValues(
        Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()])),
      );
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-accent'] });
    return () => observer.disconnect();
  }, [names]);
  return values;
}

const COLOR_VARS = COLOR_TOKENS.map((token) => `--color-${token}`);
const ACCENT_VARS = config.settings.accents.flatMap((accent) =>
  ACCENT_ROLES.map((role) => `--accent-${accent}-${role}`),
);
const ALL_VARS = [...COLOR_VARS, ...ACCENT_VARS, ...OTHER_VARS];

export function TokensScreen() {
  const values = useRootValues(ALL_VARS);
  const sizes = useVizSizes();

  return (
    <main className="mx-auto flex max-w-content flex-col gap-12 px-6 py-10">
      <header className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-display font-bold">Design tokens</h1>
          <p className="max-w-prose text-body text-ink-2">
            Every colour, size and text style in src/theme/tokens.css, live. Switch the theme and
            accent to check each one; the values update with them.
          </p>
        </div>
        <ThemeControls />
      </header>

      <Section title="Colours">
        {UNGROUPED.length > 0 && (
          <p className="text-body-sm text-danger">
            Not shown in a group: {UNGROUPED.join(', ')}. Add them to COLOR_GROUPS.
          </p>
        )}
        {COLOR_GROUPS.map((group) => (
          <div key={group.title} className="flex flex-col gap-3">
            <h3 className="text-body font-bold">{group.title}</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {group.tokens.map((token) => (
                <Swatch
                  key={token}
                  fill={colorVar(token)}
                  name={token}
                  value={values[`--color-${token}`]}
                />
              ))}
            </ul>
          </div>
        ))}
      </Section>

      <Section title="Accents">
        <p className="max-w-prose text-body-sm text-ink-2">
          Each palette in the current theme. The chosen one fills the four primary tokens above.
        </p>
        <ul className="flex flex-col gap-4">
          {config.settings.accents.map((accent) => (
            <li key={accent} className="flex flex-col gap-2">
              <h3 className="text-body font-bold capitalize">{accent}</h3>
              <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {ACCENT_ROLES.map((role) => (
                  <Swatch
                    key={role}
                    fill={accentVar(accent, role)}
                    name={role}
                    value={values[`--accent-${accent}-${role}`]}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Text">
        <ul className="flex flex-col divide-y divide-line">
          {TEXT_STYLES.map(([variant, use, sample]) => (
            <li key={variant} className="grid gap-1 py-4 md:grid-cols-4 md:gap-6">
              <div className="flex flex-col">
                <code className="text-label text-ink-2">{variant}</code>
                <span className="text-label text-muted">{use}</span>
              </div>
              <AppText variant={variant} as="p" className="md:col-span-3">
                {sample}
              </AppText>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2">
          <h3 className="text-body font-bold">Mono figures line up</h3>
          <div className="flex w-fit flex-col items-end rounded-md bg-surface px-4 py-3">
            {FIGURES.map((figure) => (
              <AppText key={figure} variant="value" weight="medium">
                {figure}
              </AppText>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Icons">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-8">
          {ICON_NAMES.map((name) => (
            <li key={name} className="flex flex-col items-center gap-2 rounded-md bg-surface p-3">
              <Icon name={name} size="lg" />
              <code className="text-index text-muted">{name}</code>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-4">
          <Icon name="streak" weight="fill" tone="signal" />
          <Icon name="done" weight="duotone" tone="success" label="Completed" />
          <Icon name="play" weight="fill" tone="primary" />
          <span className="text-label text-muted">fill, duotone and tones</span>
        </div>
      </Section>

      <Section title="Topic glyphs">
        <ul className="flex flex-wrap gap-4">
          {GLYPH_NAMES.map((glyph) => (
            <li key={glyph} title={glyph}>
              <TopicGlyph glyph={glyph} category="linear" />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Topic art">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {TOPICS.map((topic) => (
            <li key={topic.id} className="flex flex-col gap-2 rounded-xl bg-surface p-3">
              <div className="aspect-8/5">
                <TopicArt topicId={topic.id} category={topic.category} glyph={topic.glyph} />
              </div>
              <span className="text-label text-ink-2">{topic.title}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Radii">
        <ul className="flex flex-wrap gap-4">
          {RADII.map((radius) => (
            <li key={radius} className="flex flex-col items-center gap-2">
              <div className={`size-16 border-control border-edge bg-surface ${radius}`} />
              <code className="text-label text-ink-2">{radius}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Controls">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="min-h-touch rounded-lg bg-primary px-5 text-body-sm font-bold text-on-primary"
          >
            Primary action
          </button>
          <button
            type="button"
            className="min-h-touch rounded-lg border-control border-line-input px-5 text-body-sm font-bold hover:bg-hover active:bg-pressed"
          >
            Hover, press and Tab to me
          </button>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-label text-primary">
            primary-soft chip
          </span>
          <span className="rounded-sm bg-signal-soft px-3 py-2 font-mono text-value text-signal-ink">
            h(&quot;Sid&quot;) = 288
          </span>
        </div>
      </Section>

      <Section title="Sizes">
        <ValueTable
          rows={OTHER_VARS.map((name) => [name, values[name] ?? ''])}
          caption="Layout, icons, lines and focus"
        />
        <ValueTable
          rows={sizes ? Object.entries(sizes).map(([key, value]) => [key, String(value)]) : []}
          caption="Canvas (useVizSizes, in SVG units)"
        />
      </Section>
    </main>
  );
}

function ThemeControls() {
  const theme = useSettings((state) => state.theme);
  const accent = useSettings((state) => state.accent);
  const setTheme = useSettings((state) => state.setTheme);
  const setAccent = useSettings((state) => state.setAccent);

  return (
    <div className="flex flex-wrap gap-8">
      <Choice<ThemeChoice>
        legend="Theme"
        options={config.settings.themes}
        value={theme}
        onChange={setTheme}
      />
      <Choice<AccentChoice>
        legend="Accent"
        options={config.settings.accents}
        value={accent}
        onChange={setAccent}
        swatch={(option) => accentVar(option)}
      />
    </div>
  );
}

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
  swatch,
}: {
  legend: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  swatch?: (option: T) => string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-label text-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-touch cursor-pointer items-center gap-2 rounded-md border-control border-line px-3 text-body-sm capitalize hover:bg-hover has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={legend}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {swatch && (
              <span
                aria-hidden
                className="size-4 rounded-full"
                style={{ backgroundColor: swatch(option) }}
              />
            )}
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t-hairline border-line pt-8">
      <h2 className="text-headline font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Swatch({ fill, name, value }: { fill: string; name: string; value?: string }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-md border-hairline border-line bg-surface-raised">
      <span aria-hidden className="h-14" style={{ backgroundColor: fill }} />
      <span className="flex flex-col px-3 py-2">
        <code className="text-label text-ink">{name}</code>
        <code className="text-index text-muted">{value || ' '}</code>
      </span>
    </li>
  );
}

function ValueTable({ rows, caption }: { rows: (readonly [string, string])[]; caption: string }) {
  return (
    <table className="w-full max-w-prose text-left text-label">
      <caption className="mb-2 text-left text-body font-bold">{caption}</caption>
      <tbody className="divide-y divide-line">
        {rows.map(([name, value]) => (
          <tr key={name}>
            <th scope="row" className="py-1.5 pr-6 font-mono font-normal text-ink-2">
              {name}
            </th>
            <td className="py-1.5 font-mono text-ink">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
