import { describe, it, expect } from 'vitest';

import type { SceneElement, Step } from '../../core/types';
import {
  createHeapSort,
  heapSize,
  isHeap,
  traceHeapSort,
  type HeapModel,
  type HeapSortOperation,
} from './index';
import { ARRAY_ROW, heapEdgeId } from './to-scene';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const MIXED = ['4', '10', '3', '5', '1'];

const values = (heap: HeapModel) => heap.items.map((item) => item.value);
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine ?? '-');
const run = (heap: HeapModel, operation: HeapSortOperation) => traceHeapSort(heap, operation);
const arrayCells = (step: Step) =>
  step.scene.elements.filter(
    (e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === ARRAY_ROW,
  );
const sortedNumbers = (list: readonly string[]) => [...list].sort((a, b) => Number(a) - Number(b));

describe('heap sort', () => {
  it('sorts into ascending order, with nothing left in the heap', () => {
    const { model, trace } = run(createHeapSort(MIXED), { type: 'sort' });
    expect(values(model)).toEqual(['1', '3', '4', '5', '10']);
    expect(heapSize(model)).toBe(0);
    expect(trace.error).toBeUndefined();
    expect(lines(trace.steps).at(-1)).toBe('sort-done');
    expect(arrayCells(trace.steps.at(-1)!).every((cell) => cell.state !== 'default')).toBe(true);
  });

  it('sorts whatever it is given, repeats and all', () => {
    const inputs = [
      ['7', '6', '5', '4', '3', '2', '1'],
      ['1', '2', '3', '4', '5', '6', '7'],
      ['3', '1', '3', '2', '1', '3', '2', '1'],
      ['40', '12', '75', '3', '61', '28', '90', '17', '54', '8', '33', '66'],
      ['9', '9'],
    ];
    for (const input of inputs) {
      const { model } = run(createHeapSort(), { type: 'sort', values: input });
      expect(values(model)).toEqual(sortedNumbers(input));
    }
  });

  it('builds a max-heap first, then takes one round per item but the last', () => {
    const { trace } = run(createHeapSort(MIXED), { type: 'sort' });
    const used = lines(trace.steps);
    expect(used[0]).toBe('build-start');
    expect(used.filter((line) => line === 'sort-swap')).toHaveLength(MIXED.length - 1);
    expect(used.indexOf('sort-swap')).toBeGreaterThan(used.lastIndexOf('build-node'));
  });

  it('keeps the front a max-heap and the back sorted after every round', () => {
    let model = run(createHeapSort(MIXED), { type: 'build' }).model;
    expect(isHeap(model)).toBe(true);
    expect(values(model)[0]).toBe('10');
    for (let done = 1; done < MIXED.length; done++) {
      model = run(model, { type: 'round' }).model;
      expect(isHeap(model)).toBe(true);
      const tail = values(model).slice(heapSize(model));
      expect(tail).toEqual(sortedNumbers(MIXED).slice(heapSize(model)));
    }
    expect(heapSize(model)).toBe(0);
  });

  it('swaps the root to the end of the heap in one round, then sifts down inside the heap', () => {
    const built = run(createHeapSort(MIXED), { type: 'build' }).model;
    // Built: 10 5 3 4 1
    expect(values(built)).toEqual(['10', '5', '3', '4', '1']);
    const { model, trace } = run(built, { type: 'round' });
    expect(values(model)).toEqual(['5', '4', '3', '1', '10']);
    expect(model.sorted).toBe(1);
    expect(lines(trace.steps).slice(0, 3)).toEqual(['sort-swap', 'sort-placed', 'sort-sift']);
    const placed = trace.steps[1]!;
    expect(arrayCells(placed).map((cell) => cell.state)).toEqual([
      'swapping',
      'default',
      'default',
      'default',
      'swapping',
    ]);
    expect(trace.steps.at(-1)!.counters.swaps).toBeGreaterThanOrEqual(1);
  });

  it('draws the sorted tail as sorted, with its edges dimmed, while the tree keeps its shape', () => {
    let model = run(createHeapSort(MIXED), { type: 'build' }).model;
    model = run(model, { type: 'round' }).model;
    model = run(model, { type: 'round' }).model;
    const { trace } = run(model, { type: 'round' });
    const first = trace.steps[0]!;
    const nodes = first.scene.elements.filter(
      (e): e is Cell => e.kind === 'cell' && e.slot.type === 'tree-node',
    );
    expect(nodes).toHaveLength(MIXED.length);
    expect(
      arrayCells(first)
        .slice(3)
        .map((cell) => cell.state),
    ).toEqual(['sorted', 'sorted']);
    const edge = first.scene.elements.find((e) => e.id === heapEdgeId(4));
    expect(edge && 'state' in edge ? edge.state : undefined).toBe('dimmed');
    expect(first.scene.meta).toMatchObject({ heapSize: 3, sorted: 2 });
    expect(first.a11y).toContain('the last 2 are sorted');
  });

  it('never shows an item still in the heap in green during the rounds', () => {
    const { trace } = run(createHeapSort(MIXED), { type: 'sort' });
    const firstRound = trace.steps.findIndex((step) => step.codeLine === 'sort-swap');
    for (const step of trace.steps.slice(firstRound, -1)) {
      const inHeap = Number(step.scene.meta?.heapSize);
      const green = arrayCells(step)
        .slice(0, inHeap)
        .filter((cell) => cell.state === 'found' || cell.state === 'sorted');
      expect(green).toEqual([]);
    }
  });

  it('carries on from where earlier rounds stopped, without building again', () => {
    let model = run(createHeapSort(MIXED), { type: 'build' }).model;
    model = run(model, { type: 'round' }).model;
    const { model: done, trace } = run(model, { type: 'sort' });
    expect(lines(trace.steps)).not.toContain('build-start');
    expect(values(done)).toEqual(['1', '3', '4', '5', '10']);
  });

  it('refuses a round before the max-heap is built', () => {
    const { model, trace } = run(createHeapSort(MIXED), { type: 'round' });
    expect(trace.error?.code).toBe('heap-sort.not-heap');
    expect(values(model)).toEqual(MIXED);
  });

  it('has nothing to do for zero or one item, or an array already sorted', () => {
    for (const input of [[], ['5']]) {
      const { trace, model } = run(createHeapSort(input), { type: 'sort' });
      expect(trace.steps).toHaveLength(1);
      expect(model.sorted).toBe(input.length);
    }
    const done = run(createHeapSort(MIXED), { type: 'sort' }).model;
    const again = run(done, { type: 'round' });
    expect(again.trace.steps).toHaveLength(1);
    expect(again.trace.steps[0]!.caption).toEqual({ key: 'heap-sort.already' });
  });
});
