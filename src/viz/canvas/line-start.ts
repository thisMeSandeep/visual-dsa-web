/**
 * Where a new line starts from when the boxes it joins are moving (union-find's arrow from a
 * leader that goes under another). The line is drawn from where the boxes were and moves with
 * them, so it's attached all the way; drawn at its final place, it would point out of empty space
 * until its box arrived. Pure, so it's unit-tested.
 */
import type { BoxDrawable, Drawable, LineDrawable } from './types';

export type LineEnds = Pick<LineDrawable, 'x1' | 'y1' | 'x2' | 'y2'>;

export const boxesById = (drawables: readonly Drawable[]): ReadonlyMap<string, BoxDrawable> =>
  new Map(drawables.flatMap((d) => (d.kind === 'box' ? [[d.id, d] as const] : [])));

/** The line's ends, each moved back by as far as its box moves in this step. */
export function lineStart(
  line: LineDrawable,
  before: ReadonlyMap<string, BoxDrawable>,
  now: ReadonlyMap<string, BoxDrawable>,
): LineEnds {
  const moved = (id: string | undefined) => {
    const was = id === undefined ? undefined : before.get(id);
    const is = id === undefined ? undefined : now.get(id);
    // A box that's new too fades in at its place, and so does this end.
    if (!was || !is) return { x: 0, y: 0 };
    return {
      x: was.x + was.width / 2 - (is.x + is.width / 2),
      y: was.y + was.height / 2 - (is.y + is.height / 2),
    };
  };
  const from = moved(line.joins?.from);
  const to = moved(line.joins?.to);
  return {
    x1: line.x1 + from.x,
    y1: line.y1 + from.y,
    x2: line.x2 + to.x,
    y2: line.y2 + to.y,
  };
}
