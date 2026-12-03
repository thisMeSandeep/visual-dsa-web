/**
 * Tweening between two SVG paths of the same shape: same commands, same count of numbers, only
 * the numbers differ (a ground line moving down, a frame growing). Paths of different shapes
 * can't be blended this way; the canvas swaps those at once.
 */
const NUMBER = /(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/i;

/** A path's text split into [text, number, text, number, …, text]. */
export function splitPath(d: string): string[] {
  return d.split(NUMBER);
}

/** Whether two split paths differ only in their numbers. */
export function sameShape(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  // Even indices are the text between numbers.
  return a.every((part, i) => i % 2 === 1 || part === b[i]);
}

/** The path `t` of the way from `a` to `b` (0 → a, 1 → b). Both must have the same shape. */
export function mixPath(a: readonly string[], b: readonly string[], t: number): string {
  return a
    .map((part, i) =>
      i % 2 === 1 ? String(Number(part) + (Number(b[i]) - Number(part)) * t) : part,
    )
    .join('');
}
