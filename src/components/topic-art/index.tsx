import type { TopicCategory } from '@/content/schema';
import { colorVar } from '@/theme';

import { CATEGORY_TONE, TopicGlyph } from '../topic-glyph';
import { ART_VIEWBOX, DRAWINGS, type ArtPalette } from './drawings';

export type TopicArtProps = {
  topicId: string;
  /** The accent colour, and the fallback glyph's colour when a topic has no drawing yet. */
  category: TopicCategory;
  glyph: string;
};

/**
 * A topic's line drawing, scaled to fill its container while keeping its proportions. Colours,
 * stroke and type are CSS variables, so it follows the theme with no JavaScript. Topics without a
 * drawing yet show their glyph instead.
 */
export function TopicArt({ topicId, category, glyph }: TopicArtProps) {
  const drawing = DRAWINGS[topicId];
  if (!drawing) return <TopicGlyph glyph={glyph} category={category} />;

  const palette: ArtPalette = {
    ink: colorVar('ink-2'),
    muted: colorVar('muted'),
    accent: colorVar(CATEGORY_TONE[category]),
    cell: colorVar('surface-raised'),
    font: 'var(--font-mono)',
    fontSize: 'var(--art-font)',
  };
  return (
    <svg
      viewBox={ART_VIEWBOX}
      width="100%"
      height="100%"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ strokeWidth: 'var(--art-stroke)' }}
    >
      {drawing(palette)}
    </svg>
  );
}

export { DRAWINGS };
