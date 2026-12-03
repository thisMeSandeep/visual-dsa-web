import { describe, it, expect } from 'vitest';
import { tidyLayout, type TidyNode } from './tidy';

const W = 44;
const GAP = 16;
const STEP = W + GAP;

/** A binary tree from `child: [parent, side]` pairs; the first entry is the root. */
function binary(spec: Record<string, [string, 0 | 1] | null>): TidyNode[] {
  return Object.entries(spec).map(([id, link]) => ({
    id,
    index: link ? link[1] : 0,
    width: W,
    ...(link ? { parent: link[0] } : {}),
  }));
}

/** No two nodes on the same level closer than the gap. */
function expectNoOverlap(nodes: TidyNode[], places: ReturnType<typeof tidyLayout>) {
  const widths = new Map(nodes.map((n) => [n.id, n.width]));
  const levels = new Map<number, { left: number; right: number }[]>();
  for (const [id, { x, depth }] of places) {
    const half = (widths.get(id) ?? 0) / 2;
    levels.set(depth, [...(levels.get(depth) ?? []), { left: x - half, right: x + half }]);
  }
  for (const spans of levels.values()) {
    spans.sort((a, b) => a.left - b.left);
    for (let i = 1; i < spans.length; i++) {
      expect(spans[i]!.left - spans[i - 1]!.right).toBeGreaterThanOrEqual(GAP - 1e-9);
    }
  }
}

describe('tidyLayout', () => {
  it('centres a parent over its two children, one step apart', () => {
    const places = tidyLayout(binary({ r: null, a: ['r', 0], b: ['r', 1] }), {
      binary: true,
      gap: GAP,
    });
    const r = places.get('r')!;
    const a = places.get('a')!;
    const b = places.get('b')!;
    expect(a).toEqual({ x: W / 2, depth: 1 });
    expect(b.x - a.x).toBe(STEP);
    expect(r).toEqual({ x: (a.x + b.x) / 2, depth: 0 });
  });

  it('puts a lone binary child to its own side, half a step away', () => {
    const left = tidyLayout(binary({ r: null, a: ['r', 0] }), { binary: true, gap: GAP });
    expect(left.get('r')!.x - left.get('a')!.x).toBe(STEP / 2);
    const right = tidyLayout(binary({ r: null, b: ['r', 1] }), { binary: true, gap: GAP });
    expect(right.get('b')!.x - right.get('r')!.x).toBe(STEP / 2);
  });

  it('keeps a lone child of an n-ary tree straight under its parent', () => {
    const places = tidyLayout(binary({ r: null, a: ['r', 0] }), { binary: false, gap: GAP });
    expect(places.get('a')!.x).toBe(places.get('r')!.x);
  });

  it('starts the drawing at 0, whichever side the tree leans', () => {
    // A degenerate tree: each node the right child of the one before (sorted BST inserts).
    const places = tidyLayout(
      binary({ a: null, b: ['a', 1], c: ['b', 1], d: ['c', 1], e: ['d', 1] }),
      { binary: true, gap: GAP },
    );
    expect(places.get('a')!.x).toBe(W / 2);
    expect(places.get('e')).toEqual({ x: W / 2 + 4 * (STEP / 2), depth: 4 });
  });

  it('pushes subtrees apart only as far as their contours need', () => {
    //        r
    //      /   \
    //     a     b
    //      \   /
    //       c d       c and d are inner grandchildren: they'd collide without the push.
    const nodes = binary({ r: null, a: ['r', 0], b: ['r', 1], c: ['a', 1], d: ['b', 0] });
    const places = tidyLayout(nodes, { binary: true, gap: GAP });
    expectNoOverlap(nodes, places);
    expect(places.get('d')!.x - places.get('c')!.x).toBe(STEP);
    expect(places.get('r')!.x).toBe((places.get('a')!.x + places.get('b')!.x) / 2);
  });

  it('lays out a full tree four levels deep without overlap, symmetrically', () => {
    const spec: Record<string, [string, 0 | 1] | null> = { n1: null };
    for (let i = 2; i < 16; i++) spec[`n${i}`] = [`n${Math.floor(i / 2)}`, (i % 2) as 0 | 1];
    const nodes = binary(spec);
    const places = tidyLayout(nodes, { binary: true, gap: GAP });
    expectNoOverlap(nodes, places);
    // Eight leaves side by side, one step apart, the root over the middle.
    expect(places.get('n15')!.x - places.get('n8')!.x).toBe(7 * STEP);
    expect(places.get('n1')!.x).toBe((places.get('n8')!.x + places.get('n15')!.x) / 2);
  });

  it('orders children by index, not by input order', () => {
    const nodes: TidyNode[] = [
      { id: 'r', index: 0, width: W },
      { id: 'z', parent: 'r', index: 2, width: W },
      { id: 'x', parent: 'r', index: 0, width: W },
      { id: 'y', parent: 'r', index: 1, width: W },
    ];
    const places = tidyLayout(nodes, { binary: false, gap: GAP });
    expect(places.get('x')!.x).toBeLessThan(places.get('y')!.x);
    expect(places.get('y')!.x).toBeLessThan(places.get('z')!.x);
    expect(places.get('r')!.x).toBe(places.get('y')!.x);
  });

  it('spaces wide nodes by their own widths', () => {
    const nodes: TidyNode[] = [
      { id: 'r', index: 0, width: W },
      { id: 'a', parent: 'r', index: 0, width: 80 },
      { id: 'b', parent: 'r', index: 1, width: W },
    ];
    const places = tidyLayout(nodes, { binary: true, gap: GAP });
    expect(places.get('b')!.x - places.get('a')!.x).toBe(80 / 2 + GAP + W / 2);
  });

  it('lays several roots out side by side, and leaves out nodes in a cycle', () => {
    const nodes: TidyNode[] = [
      { id: 'r', index: 0, width: W },
      { id: 'loose', parent: 'missing', index: 1, width: W },
      { id: 'p', parent: 'q', index: 0, width: W },
      { id: 'q', parent: 'p', index: 0, width: W },
    ];
    const places = tidyLayout(nodes, { binary: true, gap: GAP });
    expect(places.get('loose')).toEqual({ x: places.get('r')!.x + STEP, depth: 0 });
    expect(places.has('p')).toBe(false);
    expect(places.has('q')).toBe(false);
  });

  it('returns nothing for no nodes', () => {
    expect(tidyLayout([], { binary: true, gap: GAP }).size).toBe(0);
  });
});
