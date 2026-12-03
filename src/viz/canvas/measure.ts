/**
 * Text widths for drawables that size to their text (callouts), measured with an off-screen
 * Canvas 2D context in the page's mono font. The canvas draws only after document.fonts.ready,
 * so measurements use the real font. Without a 2D context (tests), widths come from the mono
 * advance instead.
 */
let context: CanvasRenderingContext2D | null | undefined;
const cache = new Map<string, number>();

function getContext(): CanvasRenderingContext2D | null {
  if (context !== undefined) return context;
  try {
    context = document.createElement('canvas').getContext('2d');
  } catch {
    context = null;
  }
  return context;
}

export type TextFont = { size: number; weight: 'normal' | 'medium' };

/** Width in px of `text` in the mono font. `advance` is the fallback width of one character. */
export function measureText(text: string, font: TextFont, advance: number): number {
  const key = `${font.weight} ${font.size} ${text}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  const ctx = typeof document === 'undefined' ? null : getContext();
  if (!ctx) return text.length * advance;
  const family =
    getComputedStyle(document.documentElement).getPropertyValue('--font-family-mono').trim() ||
    'monospace';
  ctx.font = `${font.weight === 'medium' ? '500' : 'normal'} ${font.size}px ${family}`;
  const width = ctx.measureText(text).width;
  cache.set(key, width);
  return width;
}
