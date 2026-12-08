import { describe, it, expect } from 'vitest';
import {
  createList,
  listToScene,
  NULL_ID,
  traceCircular,
  traceList,
  withNode,
} from '@/engine/structures/linked-list';

import type {
  BoxDrawable,
  Drawable,
  LineDrawable,
  PathDrawable,
  TextDrawable,
} from '../../canvas/types';
import { SIZES } from '../../sizes.fixture';
import { layoutList, NULL_ARROW_ID } from './layout';

const byId = <T extends Drawable>(drawables: Drawable[], id: string) =>
  drawables.find((d) => d.id === id) as T | undefined;

describe('layoutList', () => {
  it('draws nodes left to right, each next arrow from box edge to box edge, then null', () => {
    const { drawables } = layoutList(listToScene(createList(['12', '7'])), SIZES);
    const first = byId<BoxDrawable>(drawables, 'node-0')!;
    const second = byId<BoxDrawable>(drawables, 'node-1')!;
    expect(second.x).toBe(first.x + SIZES.cellWidth + SIZES.linkGap);
    expect(byId<LineDrawable>(drawables, 'next-node-0')).toMatchObject({
      x1: first.x + first.width,
      x2: second.x,
      y1: first.y + first.height / 2,
      arrow: true,
    });
    const end = byId<TextDrawable>(drawables, NULL_ID)!;
    expect(end.x).toBeGreaterThan(second.x + second.width);
    expect(byId(drawables, NULL_ARROW_ID)).toBeDefined();
  });

  it('puts a doubly linked list’s next arrow above the centre and prev below', () => {
    const { drawables } = layoutList(
      listToScene(createList(['1', '2'], { kind: 'doubly' })),
      SIZES,
    );
    const next = byId<LineDrawable>(drawables, 'next-node-0')!;
    const prev = byId<LineDrawable>(drawables, 'prev-node-1')!;
    const centre = byId<BoxDrawable>(drawables, 'node-0')!.y + SIZES.nodeHeight / 2;
    expect(next.y1).toBe(centre - SIZES.linkOffset);
    expect(prev.y1).toBe(centre + SIZES.linkOffset);
    expect(prev.x2).toBeLessThan(prev.x1);
  });

  it('raises a node being linked in above the row', () => {
    const { trace } = traceList(createList(['12', '30']), {
      type: 'insertAfter',
      target: '12',
      value: '21',
    });
    const { drawables } = layoutList(trace.steps[2]!.scene, SIZES);
    const raised = byId<BoxDrawable>(drawables, 'node-2')!;
    const row = byId<BoxDrawable>(drawables, 'node-0')!;
    expect(raised.y + raised.height).toBeLessThan(row.y);
  });

  it('stacks pointer labels under their node, and points head at null when empty', () => {
    const { trace } = traceList(createList(['5'], { hasTail: true }), {
      type: 'search',
      value: '5',
    });
    const { drawables } = layoutList(trace.steps[0]!.scene, SIZES);
    const node = byId<BoxDrawable>(drawables, 'node-0')!;
    const [head, tail, cur] = ['head', 'tail', 'cur'].map((label) =>
      byId<TextDrawable>(drawables, `pointer-${label}`)!,
    );
    expect(head!.y).toBeGreaterThan(node.y + node.height);
    expect(tail!.y).toBeGreaterThan(head!.y);
    expect(cur!.y).toBeGreaterThan(tail!.y);

    const empty = layoutList(listToScene(createList()), SIZES);
    const end = byId<TextDrawable>(empty.drawables, NULL_ID)!;
    expect(byId<TextDrawable>(empty.drawables, 'pointer-head')?.x).toBeGreaterThan(end.x);
  });

  it('shows null in red when the list can’t do what was asked', () => {
    const { trace } = traceList(createList(), { type: 'delete', value: '1' });
    const { drawables } = layoutList(trace.steps.at(-1)!.scene, SIZES);
    expect(byId<TextDrawable>(drawables, NULL_ID)?.tone).toBe('danger');
  });

  it('loops a circular list’s last node back round to the head, with no null', () => {
    const list = createList(['12', '7', '30'], { circular: true });
    const { drawables, width, height } = layoutList(listToScene(list), SIZES);
    expect(byId(drawables, NULL_ID)).toBeUndefined();
    expect(byId(drawables, 'next-node-2')).toBeUndefined();
    const loop = byId<PathDrawable>(drawables, 'next-node-2-loop')!;
    expect(loop.kind).toBe('path');
    // Room for the loop either side of the row, and under the pointer labels.
    const head = byId<BoxDrawable>(drawables, 'node-0')!;
    const tail = byId<BoxDrawable>(drawables, 'node-2')!;
    expect(head.x).toBe(SIZES.linkGap / 2);
    expect(width).toBe(tail.x + tail.width + SIZES.linkGap / 2);
    const label = byId<TextDrawable>(drawables, 'pointer-head')!;
    expect(height).toBeGreaterThan(label.y + SIZES.fontLabel);
    // The same height while a walk adds cur under a node.
    const walk = traceCircular(list, { type: 'traverse' }).trace.steps[0]!.scene;
    expect(layoutList(walk, SIZES).height).toBe(height);
  });

  it('loops a cycle from the last node over the top, down into any earlier node', () => {
    const list = createList(['12', '7', '30', '4'], { loopTo: 1 });
    const plain = layoutList(listToScene(createList(['12', '7', '30', '4'])), SIZES);
    const { drawables, width, height } = layoutList(listToScene(list), SIZES);
    expect(byId(drawables, NULL_ID)).toBeUndefined();
    expect(byId(drawables, NULL_ARROW_ID)).toBeUndefined();
    expect(byId(drawables, 'next-node-3')).toBeUndefined();
    const loop = byId<PathDrawable>(drawables, 'next-node-3-loop')!;
    const target = byId<BoxDrawable>(drawables, 'node-1')!;
    const last = byId<BoxDrawable>(drawables, 'node-3')!;
    // Out of the last node's right side, then over the row (above its top), into the target's top.
    expect(loop.path.startsWith(`M ${last.x + last.width} ${last.y + last.height / 2}`)).toBe(true);
    const top = Number(/V (\S+) H/.exec(loop.path)![1]);
    expect(top).toBeLessThan(target.y);
    expect(loop.path).toContain(`H ${target.x + target.width / 2} V ${target.y} `);
    // The head stays where it was; room on the right for the loop, none for null.
    expect(byId<BoxDrawable>(drawables, 'node-0')!.x).toBe(0);
    expect(width).toBe(last.x + last.width + SIZES.linkGap / 2);
    expect(height).toBe(plain.height);
  });

  it('can loop a node back to itself', () => {
    const list = createList(['12', '7'], { loopTo: 1 });
    const { drawables } = layoutList(listToScene(list), SIZES);
    expect(byId<PathDrawable>(drawables, 'next-node-1-loop')).toBeDefined();
  });

  it('leaves a circular list’s loop as it was', () => {
    const list = createList(['12', '7', '30'], { circular: true });
    const loop = byId<PathDrawable>(
      layoutList(listToScene(list), SIZES).drawables,
      'next-node-2-loop',
    )!;
    // Into the head from the left, not from above.
    const head = byId<BoxDrawable>(layoutList(listToScene(list), SIZES).drawables, 'node-0')!;
    expect(loop.path).toContain(`H ${head.x} `);
  });

  it('arcs a link that skips nodes in the row over them, the leftmost lowest', () => {
    // 12 → 30 and 7 → 4 both skip a node: in-place reversal's stitches.
    let list = createList(['12', '7', '30', '4']);
    list = withNode(list, 'node-0', { next: 'node-2' });
    list = withNode(list, 'node-1', { next: 'node-3' });
    const { drawables } = layoutList(listToScene(list), SIZES);
    expect(byId(drawables, 'next-node-0')).toBeUndefined();
    const low = byId<PathDrawable>(drawables, 'next-node-0-skip')!;
    const high = byId<PathDrawable>(drawables, 'next-node-1-skip')!;
    const topOf = (path: PathDrawable) => Number(/V (\S+) H/.exec(path.path)![1]);
    const target = byId<BoxDrawable>(drawables, 'node-2')!;
    expect(topOf(low)).toBeLessThan(target.y);
    expect(topOf(high)).toBeLessThan(topOf(low));
    // Down into the near half of the target's top.
    expect(low.path).toContain(`H ${target.x + target.width / 4} V ${target.y} `);
    // A link to the next node is still a straight arrow.
    expect(byId<LineDrawable>(drawables, 'next-node-2')!.kind).toBe('line');
  });

  it('keeps a link straight when the node it skips is raised out of the row', () => {
    let list = createList(['12', '7', '30']);
    list = withNode(list, 'node-1', { raised: true });
    list = withNode(list, 'node-0', { next: 'node-2' });
    const { drawables } = layoutList(listToScene(list), SIZES);
    expect(byId<LineDrawable>(drawables, 'next-node-0')!.kind).toBe('line');
    expect(byId(drawables, 'next-node-0-skip')).toBeUndefined();
  });
});
