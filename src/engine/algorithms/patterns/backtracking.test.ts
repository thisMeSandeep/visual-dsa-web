import { describe, expect, it } from 'vitest';
import { config } from '@/config';

import { createRng } from '../../core/rng';
import type { Step } from '../../core/types';
import { traceChoices } from './backtracking';
import { createChoices, describeChoices, choicesToScene, type ChoiceProblem } from './choice-tree';
import { createQueens, describeQueens, isSafe, traceQueens } from './n-queens';

const limits = config.patterns.backtracking;

const run = (problem: ChoiceProblem, items: string, target?: number) =>
  traceChoices(createChoices(problem, items === '' ? [] : items.split(' '), target));
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine);
const captions = (steps: readonly Step[]) =>
  steps.map((step) => ('key' in step.caption ? step.caption.key : ''));
const tree = (step: Step) =>
  step.scene.elements.flatMap((e) => (e.kind === 'cell' && e.slot.type === 'tree' ? [e] : []));
const labels = (step: Step, state: string) =>
  tree(step).flatMap((node) => (node.state === state ? [node.value] : []));
const path = (step: Step) =>
  step.scene.elements.flatMap((e) => (e.kind === 'cell' && e.slot.type === 'row' ? [e.value] : []));

/** Every subset, by counting in binary: no path and no undo, so it can't share a mistake. */
const everySubset = (items: readonly string[]) =>
  Array.from({ length: 2 ** items.length }, (_, bits) =>
    items.filter((_item, index) => Math.floor(bits / 2 ** index) % 2 === 1),
  );
/** Every order, by putting each item into every place of the shorter orders. */
const everyOrder = (items: readonly string[]): string[][] => {
  const [first, ...rest] = items;
  return first === undefined
    ? [[]]
    : everyOrder(rest).flatMap((order) =>
        Array.from({ length: items.length }, (_, at) => order.toSpliced(at, 0, first)),
      );
};
const total = (numbers: readonly string[]) => numbers.reduce((sum, n) => sum + Number(n), 0);

describe('createChoices', () => {
  it('refuses items that repeat, don’t fit or aren’t numbers', () => {
    expect(() => createChoices('subsets', ['A', 'A'])).toThrow(/different/);
    expect(() => createChoices('subsets', [...'ABCDE'])).toThrow(RangeError);
    expect(() => createChoices('sum', ['1', '2', '3', '4', '5'], 5)).toThrow(RangeError);
    expect(() => createChoices('sum', ['1'])).toThrow(/target/);
    expect(() => createChoices('sum', ['1'], -1)).toThrow(/target/);
    expect(() => createChoices('sum', ['0'], 1)).toThrow(/whole numbers/);
    expect(() => createChoices('sum', [String(limits.numbers.range.max + 1)], 1)).toThrow(
      /whole numbers/,
    );
  });

  it('can show the whole tree before anything runs', () => {
    const scene = choicesToScene(createChoices('subsets', ['A', 'B'], undefined, true));
    expect(describeChoices(scene)).toBe('Choice tree of 4 paths: {}, A, AB, B.');
    expect(describeChoices(choicesToScene(createChoices('subsets', ['A', 'B'])))).toBe(
      'Choice tree with only the empty path.',
    );
  });
});

describe('choose, explore, undo', () => {
  it('has a step for every choose and every undo, and ends with an empty path', () => {
    const { trace } = traceChoices(createChoices('subsets', ['A', 'B']), 'walk');
    expect(trace.steps.map((step) => path(step).join(''))).toEqual([
      '',
      'A',
      'AB',
      'A',
      '',
      'B',
      '',
      '',
    ]);
    expect(lines(trace.steps).filter((line) => line === 'sub-undo')).toHaveLength(3);
  });
});

describe('subsets', () => {
  it('finds each one once', () => {
    for (const items of ['', 'A', 'A B', 'A B C', 'D C B A']) {
      const { trace } = run('subsets', items);
      const all = everySubset(items === '' ? [] : items.split(' '));
      const found = labels(trace.steps.at(-1)!, 'found');
      expect(trace.result).toBe(all.length);
      expect(new Set(found)).toEqual(new Set(all.map((subset) => subset.join('') || '{}')));
      expect(found).toHaveLength(all.length);
    }
  });

  it('reads out the path and the answers so far, the newest one too', () => {
    const { trace } = run('subsets', 'A B');
    const atAB = trace.steps.find((step) => path(step).length === 2)!;
    expect(atAB.a11y).toBe('Choice tree. Path: A, B. Answers so far: {}, A, AB.');
  });
});

describe('permutations', () => {
  it('finds every order, and only full paths are answers', () => {
    for (const items of ['', 'A', 'A B', 'C A B']) {
      const { trace } = run('permutations', items);
      const all = everyOrder(items === '' ? [] : items.split(' '));
      expect(trace.result).toBe(all.length);
      expect(new Set(labels(trace.steps.at(-1)!, 'found'))).toEqual(
        new Set(all.map((order) => order.join('') || 'start')),
      );
    }
  });

  it('refuses a tree too big to draw, and says how big it is', () => {
    const { trace } = run('permutations', 'A B C D');
    expect(trace.error).toBeDefined();
    expect(trace.steps.at(-1)!.caption).toMatchObject({
      key: 'bt.perm.many',
      params: { letters: 4, orders: 24, max: limits.maxOrderedLetters },
    });
  });
});

describe('combinations that sum to a target', () => {
  it('sorts the numbers, and cuts a branch at the first that’s too big', () => {
    const { trace } = run('sum', '6 2 5 3', 8);
    const end = trace.steps.at(-1)!;
    expect(labels(end, 'found')).toEqual(['2+6', '3+5']);
    expect(labels(end, 'dimmed')).toEqual(['2+3+5', '2+5+6', '3+6', '5+6']);
    // 2+3+6 was never looked at: 5 was already too big.
    expect(tree(end).map(({ value }) => value)).not.toContain('2+3+6');
    expect(end.scene.meta).toMatchObject({ answers: 2, calls: 9 });
    // A cut choice never joins the path.
    const cut = trace.steps.find((step) => step.codeLine === 'sum-cut')!;
    expect(path(cut)).toEqual(['2', '3']);
    expect(cut.a11y).toContain('Cut: 2+3+5.');
  });

  it('finds every combination, whatever the numbers', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rng = createRng(seed);
      const picked = new Set<number>();
      const size = rng.int(1, limits.numbers.max);
      while (picked.size < size) picked.add(rng.int(1, 9));
      const numbers = [...picked].sort((a, b) => a - b).map(String);
      const target = rng.int(0, 20);
      const { trace } = run('sum', numbers.join(' '), target);
      const all = everySubset(numbers).filter((subset) => total(subset) === target);
      expect(trace.result).toBe(all.length);
      expect(new Set(labels(trace.steps.at(-1)!, 'found'))).toEqual(
        new Set(all.map((subset) => subset.join('+') || 'start')),
      );
    }
  });

  it('says when there’s no answer, and when nothing was cut', () => {
    expect(captions(run('sum', '2 4', 5).trace.steps).at(-1)).toBe('bt.sum.none');
    expect(captions(run('sum', '1 2 3', 6).trace.steps).at(-1)).toBe('bt.sum.done.all');
    expect(captions(run('sum', '1 2 3', 3).trace.steps).at(-1)).toBe('bt.sum.done');
  });
});

describe('the choice tree', () => {
  it('lights the way from the root to where the search is', () => {
    const { trace } = run('subsets', 'A B C');
    const step = trace.steps.find((s) => path(s).join('') === 'BC')!;
    const lit = step.scene.elements.filter((e) => e.kind === 'edge' && e.state === 'active');
    expect(lit.map(({ id }) => id)).toEqual(['edge-choice-B', 'edge-choice-B-C']);
  });

  it('never moves a node once it’s drawn', () => {
    const { trace } = run('sum', '1 2 3 4', 6);
    const places = new Map<string, unknown>();
    for (const node of trace.steps.flatMap(tree)) {
      if (places.has(node.id)) expect(node.slot).toEqual(places.get(node.id));
      places.set(node.id, node.slot);
    }
  });

  it('starts again from nothing on a second run', () => {
    const first = run('subsets', 'A B');
    expect(tree(traceChoices(first.model).trace.steps[0]!)).toHaveLength(1);
  });
});

describe('N-Queens', () => {
  it('places queens that don’t attack each other, or says there’s no way', () => {
    for (let n: number = limits.board.min; n <= limits.board.max; n++) {
      const { trace, model } = traceQueens(createQueens(n));
      // Known: every board has an answer but 2 × 2 and 3 × 3.
      expect(trace.result).toBe(n !== 2 && n !== 3);
      expect(model.queens).toHaveLength(trace.result ? n : 0);
      model.queens.forEach((col, row) => {
        expect(isSafe(model.queens.slice(0, row), { row, col })).toBe(true);
      });
    }
  });

  it('gets stuck, undoes and goes on: 8 placements on a 4 × 4 board', () => {
    const { trace, model } = traceQueens(createQueens(4));
    expect(model.queens).toEqual([1, 3, 0, 2]);
    expect(trace.steps.at(-1)!.scene.meta).toMatchObject({ queens: 4, placed: 8 });
    const stuck = trace.steps.find((step) => step.scene.meta?.stuck !== undefined)!;
    expect(stuck.a11y).toBe('Board, 4 by 4. Queens at (0, 0), (1, 2). Row 2 has no safe square.');
  });

  it('refuses a board that can’t be drawn', () => {
    for (const n of [limits.board.min - 1, limits.board.max + 1, 2.5]) {
      expect(() => createQueens(n)).toThrow(RangeError);
    }
    expect(describeQueens(traceQueens(createQueens(1)).trace.steps[0]!.scene)).toBe(
      'Board, 1 by 1. No queens.',
    );
  });
});
