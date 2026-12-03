/**
 * Typed access to the design tokens in ./tokens.css for TypeScript code (docs/tech-stack.md §4.2).
 * Screens and components use class names; these helpers are for the SVG canvas, layout maths and
 * the few styles a class can't reach. Colours are always `var(--color-…)` references, never
 * values, so they follow the theme and accent with no code involved.
 */
import { useSyncExternalStore } from 'react';

/* ------------------------------------------------------------------------------------------------
 * Colours
 * ---------------------------------------------------------------------------------------------- */

export const COLOR_TOKENS = [
  // Neutrals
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
  // Semantic
  'primary',
  'on-primary',
  'primary-soft',
  'primary-track',
  'signal',
  'signal-ink',
  'signal-soft',
  'success',
  'success-ink',
  'success-soft',
  'danger',
  'danger-soft',
  // Categories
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
  // Modes
  'mode-sandbox',
  'mode-sandbox-ink',
  'mode-sandbox-soft',
  'mode-practice',
  'mode-practice-ink',
  'mode-practice-soft',
  // Overlays
  'scrim',
  // Interaction (web): hover and pressed tints
  'hover',
  'pressed',
  // Code syntax
  'code-keyword',
  'code-name',
  'code-string',
  'code-number',
  'code-comment',
  // Growth curves (Big O chart), fastest class first
  'curve-1',
  'curve-2',
  'curve-3',
  'curve-4',
  'curve-5',
  'curve-6',
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];

/** A colour token as a CSS value. Canvas fills and strokes use it, so they follow the theme. */
export const colorVar = (token: ColorToken) => `var(--color-${token})` as const;

/** The four colours each accent palette defines (tokens.css §2). */
export const ACCENT_ROLES = ['primary', 'on-primary', 'primary-soft', 'primary-track'] as const;
export type AccentRole = (typeof ACCENT_ROLES)[number];

/**
 * One accent's colour in the current theme, whichever accent is chosen: for swatches in Settings
 * and /dev/tokens. Accent names come from config.settings.accents.
 */
export const accentVar = (accent: string, role: AccentRole = 'primary') =>
  `var(--accent-${accent}-${role})` as const;

/* ------------------------------------------------------------------------------------------------
 * Canvas sizes (the --viz-* variables)
 * ---------------------------------------------------------------------------------------------- */

export const VIZ_SIZE_VARS = {
  cellWidth: '--viz-cell-width',
  cellHeight: '--viz-cell-height',
  bucketWidth: '--viz-bucket-width',
  bucketHeight: '--viz-bucket-height',
  nodeHeight: '--viz-node-height',
  gap: '--viz-gap',
  radius: '--viz-radius',
  borderWidth: '--viz-border-width',
  borderWidthActive: '--viz-border-width-active',
  edgeWidth: '--viz-edge-width',
  dimmedOpacity: '--viz-dimmed-opacity',
  dash: '--viz-dash',
  dashGap: '--viz-dash-gap',
  arrowSize: '--viz-arrow-size',
  fontValue: '--viz-font-value',
  fontDetail: '--viz-font-detail',
  fontLabel: '--viz-font-label',
  fontIndex: '--viz-font-index',
  fontCallout: '--viz-font-callout',
  monoAdvance: '--viz-mono-advance',
  labelGap: '--viz-label-gap',
  pointerLength: '--viz-pointer-length',
  pointerLabelWidth: '--viz-pointer-label-width',
  swapArc: '--viz-swap-arc',
  levelGap: '--viz-level-gap',
  splitGap: '--viz-split-gap',
  frameWidth: '--viz-frame-width',
  callNodeWidth: '--viz-call-node-width',
  treeNodeGap: '--viz-tree-node-gap',
  treeLevelGap: '--viz-tree-level-gap',
  treeNodePad: '--viz-tree-node-pad',
  graphWidth: '--viz-graph-width',
  graphHeight: '--viz-graph-height',
  weightOffset: '--viz-weight-offset',
  stackItemWidth: '--viz-stack-item-width',
  stackPadding: '--viz-stack-padding',
  stackRadius: '--viz-stack-radius',
  queueArc: '--viz-queue-arc',
  linkGap: '--viz-link-gap',
  linkOffset: '--viz-link-offset',
  entryWidth: '--viz-entry-width',
  chartWidth: '--viz-chart-width',
  chartHeight: '--viz-chart-height',
  chartDot: '--viz-chart-dot',
  calloutPadX: '--viz-callout-pad-x',
  calloutPadY: '--viz-callout-pad-y',
  charWidth: '--viz-char-width',
  charHeight: '--viz-char-height',
  charGap: '--viz-char-gap',
  sceneGap: '--viz-scene-gap',
} as const;

export type VizSizes = Record<keyof typeof VIZ_SIZE_VARS, number>;

/** Turns `46px` or `0.4` into a number. Missing or unparsable values become 0. */
function toNumber(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** The sizes, read once from <html>'s computed style. They don't change with theme or accent. */
let cachedSizes: VizSizes | null = null;

function readVizSizes(): VizSizes | null {
  if (cachedSizes) return cachedSizes;
  const style = getComputedStyle(document.documentElement);
  const entries = Object.entries(VIZ_SIZE_VARS) as [keyof VizSizes, string][];
  const sizes = Object.fromEntries(
    entries.map(([key, name]) => [key, toNumber(style.getPropertyValue(name))]),
  ) as VizSizes;
  // Before the stylesheet has loaded every size reads 0; try again next time instead of caching.
  if (sizes.cellWidth === 0) return null;
  cachedSizes = sizes;
  return sizes;
}

const neverChanges = () => () => {};
const noSizesYet = () => null;

/**
 * Canvas sizes for the viz layer, from tokens.css. Pass them into the pure layout functions.
 * `null` during prerender and the hydration render (no stylesheet to read), then the sizes: a
 * canvas draws nothing until they arrive.
 */
export function useVizSizes(): VizSizes | null {
  return useSyncExternalStore(neverChanges, readVizSizes, noSizesYet);
}
