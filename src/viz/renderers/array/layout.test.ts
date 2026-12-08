import { describe, it, expect } from 'vitest';
import { createSortedArray, searchToScene } from '@/engine/algorithms/searching';
import {
  createMergeArray,
  createSortArray,
  mergeToScene,
  sortToScene,
  traceMergeSort,
  traceSort,
} from '@/engine/algorithms/sorting';
import { arrayToScene, createArray, traceArray } from '@/engine/structures/array';

import type {
  BoxDrawable,
  Drawable,
  LineDrawable,
  PathDrawable,
  TextDrawable,
} from '../../canvas/types';
import { SIZES } from '../../sizes.fixture';
import { frameId, layoutArray, sourceFrameId } from './layout';

const boxes = (drawables: Drawable[]) =>
  drawables.filter((d): d is BoxDrawable => d.kind === 'box');
const byId = <T extends Drawable>(drawables: Drawable[], id: string) =>
  drawables.find((d) => d.id === id) as T | undefined;

describe('layoutArray', () => {
  it('draws every slot of the capacity with its index, items in their slots', () => {
    const { drawables } = layoutArray(arrayToScene(createArray(['23', '8'], 4)), SIZES);
    expect(boxes(drawables).filter((b) => b.id.startsWith('slot-'))).toHaveLength(4);
    expect(byId<TextDrawable>(drawables, 'index-3')?.text).toBe('3');
    const slot1 = byId<BoxDrawable>(drawables, 'slot-1')!;
    expect(byId<BoxDrawable>(drawables, 'item-1')).toMatchObject({ x: slot1.x, y: slot1.y });
  });

  it('shows memory addresses under the indices only when asked', () => {
    const plain = layoutArray(arrayToScene(createArray(['1'], 3)), SIZES);
    expect(byId(plain.drawables, 'address-0')).toBeUndefined();
    const shown = layoutArray(
      arrayToScene(createArray(['1'], 3, { addresses: { base: 1000, stride: 4 } })),
      SIZES,
    );
    expect(byId<TextDrawable>(shown.drawables, 'address-2')?.text).toBe('1008');
    expect(shown.height).toBeGreaterThan(plain.height);
  });

  it('points i down at its item from above', () => {
    const { trace } = traceArray(createArray(['23', '8', '42']), { type: 'get', index: 2 });
    const { drawables } = layoutArray(trace.steps.at(-1)!.scene, SIZES);
    const item = byId<BoxDrawable>(drawables, 'item-2')!;
    const label = byId<TextDrawable>(drawables, 'pointer-i')!;
    const arrow = byId<LineDrawable>(drawables, 'pointer-i-arrow')!;
    expect(label).toMatchObject({ text: 'i', x: item.x + item.width / 2 });
    expect(arrow.y2).toBeLessThan(item.y);
    expect(label.y).toBeLessThan(arrow.y1);
  });

  it('points low and high up from under the indices, quieter than mid above', () => {
    const scene = searchToScene(createSortedArray(['1', '2', '3', '4']), {
      low: 0,
      high: 3,
      mid: 1,
    });
    const { drawables } = layoutArray(scene, SIZES);
    const index = byId<TextDrawable>(drawables, 'index-0')!;
    const low = byId<TextDrawable>(drawables, 'pointer-low')!;
    const lowArrow = byId<LineDrawable>(drawables, 'pointer-low-arrow')!;
    const mid = byId<TextDrawable>(drawables, 'pointer-mid')!;
    expect(lowArrow.y2).toBeGreaterThan(index.y);
    expect(lowArrow.y2).toBeLessThan(lowArrow.y1);
    expect(low.y).toBeGreaterThan(lowArrow.y1);
    expect(low).toMatchObject({ tone: 'ink-2', align: 'center' });
    expect(mid).toMatchObject({ tone: 'signal-ink' });
  });

  it('puts two pointers at the same item either side of their arrow', () => {
    const scene = searchToScene(createSortedArray(['1', '2', '3']), { low: 2, high: 2 });
    const { drawables } = layoutArray(scene, SIZES);
    const low = byId<TextDrawable>(drawables, 'pointer-low')!;
    const high = byId<TextDrawable>(drawables, 'pointer-high')!;
    const arrow = byId<LineDrawable>(drawables, 'pointer-low-arrow')!;
    expect(low).toMatchObject({ align: 'right' });
    expect(high).toMatchObject({ align: 'left' });
    expect(low.x).toBeLessThan(arrow.x1);
    expect(high.x).toBeGreaterThan(arrow.x1);
  });

  it('keeps the same size whether or not low and high are showing', () => {
    const model = createSortedArray(['1', '2', '3']);
    const resting = layoutArray(searchToScene(model), SIZES);
    const searching = layoutArray(searchToScene(model, { low: 0, high: 2, mid: 1 }), SIZES);
    const plain = layoutArray(arrayToScene(model), SIZES);
    expect(resting.height).toBe(searching.height);
    expect(plain.height).toBeLessThan(resting.height);
  });

  it('lifts a held item above its slot, with room kept for it at rest', () => {
    const { trace } = traceSort(createSortArray(['3', '1', '2']), 'insertion-sort');
    const { drawables, height } = layoutArray(trace.steps[1]!.scene, SIZES);
    const key = byId<BoxDrawable>(drawables, 'item-1')!;
    const slot = byId<BoxDrawable>(drawables, 'slot-1')!;
    expect(key.x).toBe(slot.x);
    expect(key.y + key.height).toBeLessThan(slot.y);
    const rest = layoutArray(
      sortToScene('insertion-sort')(createSortArray(['3', '1', '2'])),
      SIZES,
    );
    expect(rest.height).toBe(height);
  });

  it('moves swapping items along an arc, and only those', () => {
    const { trace } = traceSort(createSortArray(['3', '1', '2']), 'bubble-sort');
    const swapping = layoutArray(trace.steps[2]!.scene, SIZES).drawables;
    expect(byId<BoxDrawable>(swapping, 'item-0')).toMatchObject({ arc: true });
    expect(byId<BoxDrawable>(swapping, 'item-1')).toMatchObject({ arc: true });
    expect(byId<BoxDrawable>(swapping, 'item-2')?.arc).toBeUndefined();
  });

  it('shows an item’s tag as its second line', () => {
    const { drawables } = layoutArray(arrayToScene(createSortArray(['5a', '3'])), SIZES);
    expect(byId<BoxDrawable>(drawables, 'item-0')).toMatchObject({ value: '5', detail: 'a' });
  });

  it('draws merge sort’s split levels under the array, centred and split apart', () => {
    const model = createMergeArray(['6', '3', '8', '1']);
    const rest = layoutArray(mergeToScene(model), SIZES);
    const slot0 = byId<BoxDrawable>(rest.drawables, 'slot-0')!;
    const level1 = [0, 1, 2, 3].map((i) => byId<BoxDrawable>(rest.drawables, `level-1-${i}`)!);
    const level2 = [0, 1, 2, 3].map((i) => byId<BoxDrawable>(rest.drawables, `level-2-${i}`)!);
    expect(level1.every((box) => box.state === 'dimmed' && box.y > slot0.y)).toBe(true);
    expect(level2[0]!.y).toBeGreaterThan(level1[0]!.y);
    // Level 1 has one split gap between index 1 and 2; level 2 one between each pair.
    const step = SIZES.cellWidth + SIZES.gap;
    expect(level1[2]!.x - level1[1]!.x).toBe(step + SIZES.splitGap);
    expect(level1[1]!.x - level1[0]!.x).toBe(step);
    expect(level2[1]!.x - level2[0]!.x).toBe(step + SIZES.splitGap);
    // The array sits centred over the widest level.
    expect(slot0.x - level2[0]!.x).toBe((3 * SIZES.splitGap) / 2);
    expect(rest.width).toBeCloseTo(level2[3]!.x + SIZES.cellWidth + SIZES.stackPadding);

    const { trace } = traceMergeSort(model);
    const split = layoutArray(trace.steps[1]!.scene, SIZES);
    expect(byId<BoxDrawable>(split.drawables, 'item-2')).toMatchObject({
      x: level1[2]!.x,
      y: level1[2]!.y,
    });
    expect(split.height).toBe(rest.height);
  });

  it('draws the old array above while growing, and the copied item down in the new one', () => {
    const { trace } = traceArray(createArray(['1', '2'], 2), { type: 'push', value: '3' });
    const copying = layoutArray(trace.steps[2]!.scene, SIZES);
    const copied = byId<BoxDrawable>(copying.drawables, 'item-0')!;
    const waiting = byId<BoxDrawable>(copying.drawables, 'item-1')!;
    const leftBehind = byId<BoxDrawable>(copying.drawables, 'copied:item-0')!;
    expect(byId<PathDrawable>(copying.drawables, sourceFrameId(2))).toBeDefined();
    expect(byId<PathDrawable>(copying.drawables, frameId(4))).toBeDefined();
    expect(waiting.y).toBe(leftBehind.y);
    expect(copied.y).toBeGreaterThan(waiting.y);
    expect(leftBehind.state).toBe('dimmed');

    const done = layoutArray(trace.steps.at(-1)!.scene, SIZES);
    expect(byId(done.drawables, sourceFrameId(2))).toBeUndefined();
    expect(done.height).toBeLessThan(copying.height);
  });

  it('turns the frame red on an out-of-bounds index', () => {
    const { trace } = traceArray(createArray(['1']), { type: 'get', index: 3 });
    const { drawables } = layoutArray(trace.steps.at(-1)!.scene, SIZES);
    expect(byId<PathDrawable>(drawables, frameId(4))?.tone).toBe('danger');
  });
});

describe('layoutArray: rows and a table under the array', () => {
  const model = createArray(['5', '3', '8', '1'], 4);
  const plain = layoutArray(arrayToScene(model), SIZES);
  const row = (label: string, values: string[]) => ({
    label,
    cells: values.map((value, index) => ({ id: `${label}-${index}`, value })),
  });

  it('leaves an array with no rows or table as it was', () => {
    const empty = layoutArray(arrayToScene(model, { rows: [], rowRoom: 3 }), SIZES);
    expect(empty).toEqual(plain);
  });

  it('draws a row under the array, each cell under the slot of the same index', () => {
    const { drawables, height, width } = layoutArray(
      arrayToScene(model, { rows: [row('stack', ['0', '2'])] }),
      SIZES,
    );
    const label = byId<TextDrawable>(drawables, 'row-label-stack')!;
    expect(label.text).toBe('stack');
    expect(label.y).toBeGreaterThan(plain.height);
    const cell = byId<BoxDrawable>(drawables, 'stack-1')!;
    expect(cell.x).toBe(byId<BoxDrawable>(drawables, 'slot-1')!.x);
    expect(cell.value).toBe('2');
    expect(height).toBeGreaterThan(plain.height);
    expect(width).toBe(plain.width);
  });

  it('keeps an empty row’s room, so the drawing is the same size empty and full', () => {
    const empty = layoutArray(arrayToScene(model, { rows: [row('deque', [])], rowRoom: 3 }), SIZES);
    const full = layoutArray(
      arrayToScene(model, { rows: [row('deque', ['8', '1', '0'])], rowRoom: 3 }),
      SIZES,
    );
    expect(byId(empty.drawables, 'row-label-deque')).toBeDefined();
    expect([empty.width, empty.height]).toEqual([full.width, full.height]);
  });

  it('stacks several rows, top to bottom in order', () => {
    const { drawables } = layoutArray(
      arrayToScene(model, { rows: [row('prefix', ['0', '5']), row('answer', ['3'])] }),
      SIZES,
    );
    const top = (id: string) => byId<TextDrawable>(drawables, id)!.y;
    expect(top('row-label-prefix')).toBeLessThan(top('row-label-answer'));
  });

  it('widens the drawing for a row longer than the array (prefix sums have n + 1)', () => {
    const { width } = layoutArray(
      arrayToScene(model, { rows: [row('prefix', ['0', '5', '8', '16', '17'])] }),
      SIZES,
    );
    expect(width).toBeGreaterThan(plain.width);
  });

  it('draws a key → value table under the rows, keys as labels', () => {
    const { drawables } = layoutArray(
      arrayToScene(model, {
        rows: [row('prefix', ['0'])],
        table: { columns: ['count'], rows: [row('a', ['2']), row('b', ['1'])] },
      }),
      SIZES,
    );
    expect(byId<TextDrawable>(drawables, 'table-column-count')).toBeDefined();
    expect(byId<TextDrawable>(drawables, 'table-label-a')?.text).toBe('a');
    expect(byId<BoxDrawable>(drawables, 'a-0')?.value).toBe('2');
    const prefixCell = byId<BoxDrawable>(drawables, 'prefix-0')!;
    expect(byId<BoxDrawable>(drawables, 'b-0')!.y).toBeGreaterThan(prefixCell.y);
  });

  it('widens the key column for a long key, so it clears the cells', () => {
    const at = (key: string) => {
      const { drawables } = layoutArray(
        arrayToScene(model, { table: { rows: [row(key, ['2'])], side: 'right' } }),
        SIZES,
      );
      const label = byId<TextDrawable>(drawables, `table-label-${key}`)!;
      return byId<BoxDrawable>(drawables, `${key}-0`)!.x - label.x;
    };
    expect(at('a')).toBe(SIZES.pointerLabelWidth);
    const long = 'day 1';
    expect(at(long)).toBeGreaterThanOrEqual(long.length * SIZES.fontLabel * SIZES.monoAdvance);
  });

  it('keeps room for the table’s keys, so it doesn’t grow as keys arrive', () => {
    const at = (keys: string[]) =>
      layoutArray(
        arrayToScene(model, {
          table: { columns: ['count'], rows: keys.map((key) => row(key, ['1'])), room: 3 },
        }),
        SIZES,
      );
    expect(byId(at([]).drawables, 'table-column-count')).toBeDefined();
    expect(at([]).height).toBe(at(['a', 'b', 'c']).height);
    expect(at(['a', 'b', 'c', 'd']).height).toBeGreaterThan(at([]).height);
  });

  it('puts the table beside the array when asked', () => {
    const { drawables, width, height } = layoutArray(
      arrayToScene(model, { table: { rows: [row('a', ['2'])], side: 'right' } }),
      SIZES,
    );
    expect(byId<TextDrawable>(drawables, 'table-label-a')!.x).toBeGreaterThan(plain.width);
    expect(width).toBeGreaterThan(plain.width);
    expect(height).toBe(plain.height);
  });

  it('keeps a table beside the array clear of a row that is wider than the array', () => {
    const wide = row('prefix', ['0', '1', '2', '3', '4', '5', '6']);
    const { drawables } = layoutArray(
      arrayToScene(model, {
        rows: [wide],
        rowRoom: 7,
        table: { rows: [row('a', ['2'])], side: 'right' },
      }),
      SIZES,
    );
    const lastCell = byId<BoxDrawable>(drawables, 'prefix-6')!;
    expect(byId<TextDrawable>(drawables, 'table-label-a')!.x).toBeGreaterThan(
      lastCell.x + lastCell.width,
    );
  });

  it('puts a cell with a slot of its own under that slot, leaving gaps', () => {
    const { drawables } = layoutArray(
      arrayToScene(model, {
        rows: [{ label: 'answer', cells: [{ id: 'a-2', value: '8', at: 2 }] }],
      }),
      SIZES,
    );
    expect(byId<BoxDrawable>(drawables, 'a-2')!.x).toBe(byId<BoxDrawable>(drawables, 'slot-2')!.x);
  });

  it('numbers an indexed row underneath', () => {
    const { drawables } = layoutArray(
      arrayToScene(model, { rows: [{ ...row('prefix', ['0', '1']), indexed: true }] }),
      SIZES,
    );
    expect(byId<TextDrawable>(drawables, 'row-index-prefix-1')?.text).toBe('1');
  });
});
