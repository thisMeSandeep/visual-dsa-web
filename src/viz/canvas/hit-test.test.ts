import { describe, it, expect } from 'vitest';
import { distanceToSegment, hitTest } from './hit-test';
import type { Drawable } from './types';

const node = (id: string, x: number, y: number): Drawable => ({
  kind: 'box',
  id,
  x,
  y,
  width: 44,
  height: 44,
  state: 'default',
  value: id,
  round: true,
});

const DRAWABLES: Drawable[] = [
  { kind: 'line', id: 'edge', x1: 44, y1: 22, x2: 200, y2: 22, tone: 'edge', arrow: false },
  {
    kind: 'text',
    id: 'edge-weight',
    x: 120,
    y: 10,
    text: '4',
    font: 'index',
    tone: 'ink-2',
    align: 'center',
  },
  node('A', 0, 0),
  node('B', 200, 0),
];

describe('hitTest', () => {
  it('finds a node by its circle, not its square corner', () => {
    expect(hitTest(DRAWABLES, { x: 22, y: 22 }, 0)).toBe('A');
    expect(hitTest(DRAWABLES, { x: 2, y: 2 }, 0)).toBeUndefined();
    expect(hitTest(DRAWABLES, { x: 2, y: 2 }, 8)).toBe('A');
  });

  it('prefers a node over the edge running into it', () => {
    expect(hitTest(DRAWABLES, { x: 210, y: 22 }, 12)).toBe('B');
  });

  it('finds the nearest edge or label within reach, and nothing far away', () => {
    expect(hitTest(DRAWABLES, { x: 100, y: 26 }, 12)).toBe('edge');
    expect(hitTest(DRAWABLES, { x: 121, y: 9 }, 12)).toBe('edge-weight');
    expect(hitTest(DRAWABLES, { x: 100, y: 100 }, 12)).toBeUndefined();
  });

  it('measures distance to a segment, including past its ends', () => {
    expect(distanceToSegment({ x: 5, y: 3 }, 0, 0, 10, 0)).toBe(3);
    expect(distanceToSegment({ x: 13, y: 4 }, 0, 0, 10, 0)).toBe(5);
    expect(distanceToSegment({ x: 3, y: 4 }, 0, 0, 0, 0)).toBe(5);
  });
});
