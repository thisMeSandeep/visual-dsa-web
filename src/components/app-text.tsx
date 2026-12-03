import type { ElementType, ReactNode } from 'react';

/** Size and line height (tokens.css §5), and the family that goes with it. */
const VARIANTS = {
  display: 'text-display font-sans',
  title: 'text-title font-sans',
  headline: 'text-headline font-sans',
  caption: 'text-caption font-sans',
  body: 'text-body font-sans',
  'body-sm': 'text-body-sm font-sans',
  label: 'text-label font-sans',
  overline: 'text-overline font-sans uppercase',
  tab: 'text-tab font-sans',
  // Mono: every figure the same width, so columns of numbers line up.
  'value-xl': 'text-value-xl font-mono tabular-nums',
  'value-lg': 'text-value-lg font-mono tabular-nums',
  value: 'text-value font-mono tabular-nums',
  code: 'text-code font-mono tabular-nums',
  index: 'text-index font-mono tabular-nums',
} as const;

const WEIGHTS = { regular: 'font-normal', medium: 'font-medium', bold: 'font-bold' } as const;

const TONES = {
  ink: 'text-ink',
  'ink-2': 'text-ink-2',
  muted: 'text-muted',
  primary: 'text-primary',
  'on-primary': 'text-on-primary',
  signal: 'text-signal-ink',
  success: 'text-success-ink',
  danger: 'text-danger',
} as const;

/** Headings default to heading elements, so the page outline is real; everything else is a <p>. */
const DEFAULT_ELEMENT: Partial<Record<TextVariant, ElementType>> = {
  display: 'h1',
  title: 'h2',
  headline: 'h3',
};

export type TextVariant = keyof typeof VARIANTS;
export type TextWeight = keyof typeof WEIGHTS;
export type TextTone = keyof typeof TONES;

export type AppTextProps = {
  variant: TextVariant;
  /** Default: bold for display, title and headline; regular otherwise. */
  weight?: TextWeight;
  /** Default: `inherit`, the surrounding colour. */
  tone?: TextTone | 'inherit';
  /** The HTML element. Default: h1/h2/h3 for the heading variants, p otherwise. */
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

/** All text on the site: one of the type scale's variants, in the right family, weight and tone. */
export function AppText({
  variant,
  weight,
  tone = 'inherit',
  as,
  className,
  children,
}: AppTextProps) {
  const Element = as ?? DEFAULT_ELEMENT[variant] ?? 'p';
  const resolvedWeight = weight ?? (DEFAULT_ELEMENT[variant] ? 'bold' : 'regular');
  const classes = [
    VARIANTS[variant],
    WEIGHTS[resolvedWeight],
    tone === 'inherit' ? '' : TONES[tone],
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return <Element className={classes}>{children}</Element>;
}
