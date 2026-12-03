/**
 * Which drawable a tap landed on (ARCHITECTURE §6.2, item 8). Pure, so it's unit-tested. Points
 * are in drawing coordinates (the layout's), and `slop` is the extra reach around small targets,
 * already converted from screen points by the caller.
 */
import type { Drawable } from './types';

type Point = { x: number; y: number };

/** Shortest distance from `p` to the segment from (x1, y1) to (x2, y2). */
export function distanceToSegment(
  p: Point,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const t =
    lengthSquared === 0
      ? 0
      : Math.min(1, Math.max(0, ((p.x - x1) * dx + (p.y - y1) * dy) / lengthSquared));
  return Math.hypot(p.x - (x1 + t * dx), p.y - (y1 + t * dy));
}

/**
 * The id of the drawable under `point`: boxes first (the last drawn is on top; round ones are hit
 * as their shape), then the nearest line or label within `slop`. Undefined over empty space.
 */
export function hitTest(
  drawables: readonly Drawable[],
  point: Point,
  slop: number,
): string | undefined {
  for (let i = drawables.length - 1; i >= 0; i--) {
    const d = drawables[i]!;
    if (d.kind !== 'box') continue;
    if (d.round) {
      // A circle, or a pill: the nearest point on its centre line, plus its radius.
      const r = d.height / 2;
      const cy = d.y + r;
      const distance = distanceToSegment(point, d.x + r, cy, d.x + d.width - r, cy);
      if (distance <= r + slop) return d.id;
    } else if (
      point.x >= d.x - slop &&
      point.x <= d.x + d.width + slop &&
      point.y >= d.y - slop &&
      point.y <= d.y + d.height + slop
    ) {
      return d.id;
    }
  }
  let nearest: { id: string; distance: number } | undefined;
  for (const d of drawables) {
    const distance =
      d.kind === 'line'
        ? distanceToSegment(point, d.x1, d.y1, d.x2, d.y2)
        : d.kind === 'text'
          ? Math.hypot(point.x - d.x, point.y - d.y)
          : Infinity;
    if (distance <= slop && (!nearest || distance < nearest.distance))
      nearest = { id: d.id, distance };
  }
  return nearest?.id;
}
