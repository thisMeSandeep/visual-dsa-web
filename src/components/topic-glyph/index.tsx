import type { TopicCategory } from '@/content/schema';
import { colorVar, type ColorToken } from '@/theme';

import { GLYPHS, GLYPH_NAMES, GLYPH_VIEWBOX, type GlyphName } from './glyphs';

export { GLYPH_NAMES, type GlyphName } from './glyphs';

/** Each topic category's glyph colour. */
export const CATEGORY_TONE: Record<TopicCategory, ColorToken> = {
  foundations: 'cat-foundations',
  linear: 'cat-linear',
  hashing: 'cat-hashing',
  trees: 'cat-trees',
  graphs: 'cat-graphs',
  algorithms: 'cat-algorithms',
};

/** Text-safe category colours, for a category label beside its glyph. Full class names, so
 * Tailwind sees each one. */
export const CATEGORY_TEXT_CLASS: Record<TopicCategory, string> = {
  foundations: 'text-cat-foundations-ink',
  linear: 'text-cat-linear-ink',
  hashing: 'text-cat-hashing-ink',
  trees: 'text-cat-trees-ink',
  graphs: 'text-cat-graphs-ink',
  algorithms: 'text-cat-algorithms-ink',
};

/** A soft wash of each category's colour, behind a topic's drawing on its card. */
export const CATEGORY_SOFT_CLASS: Record<TopicCategory, string> = {
  foundations: 'bg-cat-foundations/10',
  linear: 'bg-cat-linear/10',
  hashing: 'bg-cat-hashing/10',
  trees: 'bg-cat-trees/10',
  graphs: 'bg-cat-graphs/10',
  algorithms: 'bg-cat-algorithms/10',
};

const isGlyphName = (name: string): name is GlyphName =>
  (GLYPH_NAMES as readonly string[]).includes(name);

export type TopicGlyphProps = {
  /** Glyph name from content (checked by `bun run validate:content`). */
  glyph: string;
  category: TopicCategory;
  /** md (--glyph-size) in topic rows, sm (--glyph-size-sm) next to a category label. */
  size?: 'md' | 'sm';
};

/** A topic's structure drawn as a line glyph in its category colour. No background tile. */
export function TopicGlyph({ glyph, category, size = 'md' }: TopicGlyphProps) {
  if (!isGlyphName(glyph)) return null;
  const side = size === 'sm' ? 'var(--glyph-size-sm)' : 'var(--glyph-size)';
  return (
    <svg
      viewBox={GLYPH_VIEWBOX}
      fill="none"
      stroke={colorVar(CATEGORY_TONE[category])}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ width: side, height: side, strokeWidth: 'var(--glyph-stroke)', flexShrink: 0 }}
    >
      {GLYPHS[glyph].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
