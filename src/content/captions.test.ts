import { describe, it, expect } from 'vitest';
import { config } from '@/config';
import { compileLesson } from '@/engine/lesson/compile';
import { createGraph, traceGraph, type GraphOperation } from '@/engine/structures/graph';
import {
  createHeap,
  createHeapSort,
  createMergeLists,
  createTopK,
  traceHeap,
  traceHeapSort,
  traceMergeLists,
  traceTopK,
  type HeapModel,
  type HeapOperation,
  type HeapSortOperation,
  type TopKMode,
} from '@/engine/structures/heap';
import {
  createAvl,
  createBinaryTree,
  createBst,
  traceTree,
  traceTreeDfs,
  type TreeDfsOperation,
  type TreeModel,
  type TreeOperation,
} from '@/engine/structures/tree';
import { createForest, traceForest } from '@/engine/structures/union-find';
import type { Caption, Trace } from '@/engine/core/types';
import {
  createRecursion,
  traceRecursion,
  type RecursiveFunction,
} from '@/engine/foundations/recursion';
import {
  createChoices,
  createGrid,
  createIntervals,
  createPointerArray,
  createQueens,
  createWindowArray,
  traceChoices,
  traceGrid,
  traceIntervals,
  traceQueens,
  tracePointers,
  traceWindow,
  type GridOperation,
  type GridProblem,
  type IntervalProblem,
  type PointerOperation,
  type WindowOperation,
} from '@/engine/algorithms/patterns';
import {
  createSortedArray,
  traceSearch,
  type SearchOperation,
} from '@/engine/algorithms/searching';
import {
  createMergeArray,
  createSortArray,
  SORT_ALGORITHMS,
  traceMergeSort,
  traceSort,
} from '@/engine/algorithms/sorting';
import {
  CURVE_IDS,
  createGrowth,
  traceGrowth,
  type GrowthOperation,
} from '@/engine/foundations/big-o';
import {
  createArray,
  traceArray,
  type ArrayModel,
  type ArrayOperation,
} from '@/engine/structures/array';

import {
  createTable,
  traceHashTable,
  type HashModel,
  type HashOperation,
} from '@/engine/structures/hash-table';
import {
  createList,
  traceList,
  type ListModel,
  type ListOperation,
  traceCircular,
  type CircularOperation,
  type ListModel as CircularModel,
} from '@/engine/structures/linked-list';
import {
  createQueue,
  traceDeque,
  type DequeOperation,
  type QueueModel as DequeModel,
} from '@/engine/structures/queue';

import {
  createLoopList,
  createPeakArray,
  createReversalList,
  createRotatedArray,
  createShip,
  createStackArray,
  traceFastSlow,
  traceMono,
  tracePeak,
  traceReversal,
  traceRotated,
  traceShip,
  type FastSlowOperation,
  type MonoOperation,
  type ReversalOperation,
} from '@/engine/algorithms/patterns';

import { CAPTIONS, captionSegments, captionText } from './captions';
import { chapterTitles } from './registry';
import { lesson as stackRecipe } from './topics/stack/lesson';
import { meta as stackMeta } from './topics/stack/meta';

describe('captionText', () => {
  it('fills params into a template', () => {
    expect(captionText({ key: 'stack.pushed', params: { value: '42' } })).toBe(
      '**42** goes on top. It is now the **top** item.',
    );
  });

  it('uses authored text as it is', () => {
    expect(captionText({ text: 'A stack is like a pile of plates.' })).toBe(
      'A stack is like a pile of plates.',
    );
  });

  it('shows the key for an unknown caption, and leaves missing params visible', () => {
    expect(captionText({ key: 'stack.nope' })).toBe('stack.nope');
    expect(captionText({ key: 'stack.pushed' })).toBe(
      '**{value}** goes on top. It is now the **top** item.',
    );
  });
});

describe('captionSegments', () => {
  it('splits text into plain and bold runs', () => {
    expect(captionSegments('**Sid** also hashes to bucket 2, a **collision**.')).toEqual([
      { text: 'Sid', bold: true },
      { text: ' also hashes to bucket 2, a ', bold: false },
      { text: 'collision', bold: true },
      { text: '.', bold: false },
    ]);
  });

  it('returns plain text unchanged', () => {
    expect(captionSegments('Clear removes all 3 items.')).toEqual([
      { text: 'Clear removes all 3 items.', bold: false },
    ]);
  });
});

describe('caption catalogue', () => {
  const lesson = compileLesson(stackRecipe, chapterTitles(stackMeta));

  it('has text for every caption the stack lesson uses', () => {
    const keys = new Set(
      lesson.steps.flatMap((step) => ('key' in step.caption ? [step.caption.key] : [])),
    );
    for (const key of keys) expect(CAPTIONS).toHaveProperty([key]);
  });

  it('leaves no placeholder unfilled in the stack lesson', () => {
    for (const step of lesson.steps) expect(captionText(step.caption)).not.toMatch(/\{\w+\}/);
  });
});

describe('array captions', () => {
  const keys = (trace: Trace) =>
    trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));

  it('has a caption for every key the operations use', () => {
    const operations: [ArrayModel, ArrayOperation][] = [
      [createArray(['1', '2']), { type: 'get', index: 0 }],
      [createArray(['1', '2']), { type: 'get', index: 4 }],
      [createArray(), { type: 'get', index: 0 }],
      [createArray(['1']), { type: 'set', index: 0, value: '2' }],
      [createArray(['1', '2'], 2), { type: 'push', value: '3' }],
      [createArray(Array.from({ length: 8 }, String), 8), { type: 'push', value: '3' }],
      [createArray(Array.from({ length: 12 }, String), 12), { type: 'push', value: '3' }],
      [createArray(['1', '2'], 4), { type: 'insert', index: 0, value: '3' }],
      [createArray(['1', '2'], 4), { type: 'insert', index: 2, value: '3' }],
      [createArray(['1', '2'], 4), { type: 'insert', index: 3, value: '3' }],
      [createArray(['1', '2']), { type: 'removeAt', index: 0 }],
      [createArray(['1', '2']), { type: 'removeAt', index: 1 }],
      [createArray(['1', '2']), { type: 'search', value: '2' }],
      [createArray(['1', '2']), { type: 'search', value: '3' }],
      [createArray(), { type: 'search', value: '3' }],
      [createArray(['1']), { type: 'traverse' }],
      [createArray(), { type: 'traverse' }],
    ];
    const used = operations.flatMap(([model, operation]) =>
      keys(traceArray(model, operation).trace),
    );
    expect(used.filter((key) => !(key in CAPTIONS))).toEqual([]);
  });
});

describe('binary search captions', () => {
  it('has a caption for every key the searches use, with every placeholder filled', () => {
    const sorted = ['2', '5', '7', '7', '9'];
    const cases: [string[], SearchOperation][] = [
      [sorted, { type: 'binarySearch', value: '9' }],
      [sorted, { type: 'binarySearch', value: '2' }],
      [sorted, { type: 'binarySearch', value: '6' }],
      [['9', '2', '5'], { type: 'binarySearch', value: '5' }],
      [[], { type: 'binarySearch', value: '5' }],
      [sorted, { type: 'findFirst', value: '7' }],
      [sorted, { type: 'findFirst', value: '6' }],
      [sorted, { type: 'findLast', value: '7' }],
      [[], { type: 'findLast', value: '7' }],
    ];
    for (const [values, operation] of cases) {
      for (const step of traceSearch(createSortedArray(values), operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('sorting captions', () => {
  it('has a caption for every key the sorts use, with every placeholder filled', () => {
    const arrays = [
      [],
      ['4'],
      ['3', '1', '2'],
      ['1', '2', '3'],
      ['5a', '3', '5b', '1'],
      ['3', '2', '1'],
    ];
    for (const algorithm of SORT_ALGORITHMS) {
      for (const values of arrays) {
        for (const options of [{}, { rounds: 1 }, { from: 1 }, { pivot: 'random' as const }]) {
          const { trace } = traceSort(createSortArray(values), algorithm, options);
          for (const step of trace.steps) {
            if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
            const text = captionText(step.caption);
            expect(text).not.toMatch(/\{\w+\}/);
            expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
          }
        }
      }
    }
  });
});

describe('merge sort captions', () => {
  it('has a caption for every key merge sort uses, with every placeholder filled', () => {
    const arrays = [
      [],
      ['4'],
      ['3', '1', '2'],
      ['5a', '3', '5b', '1'],
      ['9', '8', '7', '6', '5', '4'],
    ];
    for (const values of arrays) {
      for (const options of [{}, { depth: 1 }]) {
        for (const step of traceMergeSort(createMergeArray(values), options).trace.steps) {
          if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
          const text = captionText(step.caption);
          expect(text).not.toMatch(/\{\w+\}/);
          expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
        }
      }
    }
  });
});

describe('two pointers and sliding window captions', () => {
  const check = (steps: readonly { caption: Caption }[]) => {
    for (const step of steps) {
      if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
      const text = captionText(step.caption);
      expect(text).not.toMatch(/\{\w+\}/);
      expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
    }
  };

  it('has a caption for every key the patterns use, with every placeholder filled', () => {
    const pointerCases: [string[], PointerOperation][] = [
      [['1', '2', '3'], { type: 'reverse' }],
      [['1'], { type: 'reverse' }],
      [['1', '3', '4', '6'], { type: 'pairSum', target: 7 }],
      [['1', '3', '4', '6'], { type: 'pairSum', target: 99 }],
      [['8', '1', '6'], { type: 'pairSum', target: 7 }],
      [['1'], { type: 'pairSum', target: 7 }],
      [['1', '1', '2', '3', '3'], { type: 'removeDuplicates' }],
      [['1'], { type: 'removeDuplicates' }],
    ];
    for (const [values, operation] of pointerCases) {
      check(tracePointers(createPointerArray(values), operation).trace.steps);
    }
    const windowCases: [string[], number, WindowOperation][] = [
      [['2', '1', '5', '1', '3'], 2, { type: 'maxSum' }],
      [['a', 'b'], 2, { type: 'maxSum' }],
      [[], 1, { type: 'maxSum' }],
      [['a', 'b', 'a', 'c', 'b', 'b'], 1, { type: 'longestUnique' }],
      [[], 1, { type: 'longestUnique' }],
      [['1', '3', '2', '5', '4'], 3, { type: 'windowMax' }],
      [['1', '2'], 1, { type: 'setWindow', k: 2 }],
      [['1', '2'], 1, { type: 'setWindow', k: 5 }],
    ];
    for (const [values, k, operation] of windowCases) {
      check(traceWindow(createWindowArray(values, k), operation).trace.steps);
    }
  });
});

describe('monotonic stack captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const runs: [string, MonoOperation][] = [
      ['2 7 3 5 4 6 8', { type: 'nextGreater' }],
      ['5', { type: 'nextGreater' }],
      ['', { type: 'nextGreater' }],
      ['73 74 75 71 69 72 76 73', { type: 'warmer' }],
      ['1 2', { type: 'warmer' }],
      ['2 1 5 6 2 3', { type: 'largestRectangle' }],
      ['0 0', { type: 'largestRectangle' }],
      ['57 14 2 73 0 75 25 89', { type: 'largestRectangle' }],
    ];
    for (const [values, operation] of runs) {
      const model = createStackArray(values.split(' ').filter(Boolean));
      for (const step of traceMono(model, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('modified binary search captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const traces = [
      traceRotated(createRotatedArray(['0', '1', '2', '4', '5', '6', '7'], 3), {
        type: 'search',
        target: 0,
      }),
      traceRotated(createRotatedArray(['0', '1', '2', '4', '5', '6', '7'], 5), {
        type: 'search',
        target: 3,
      }),
      traceRotated(createRotatedArray(['1', '2', '3'], 1), { type: 'whichHalf' }),
      traceRotated(createRotatedArray([]), { type: 'search', target: 1 }),
      tracePeak(createPeakArray(['1', '3', '5', '4', '2', '6', '1'])),
      tracePeak(createPeakArray(['4'])),
      traceShip(createShip([2, 3, 1, 2, 4], 3)),
      traceShip(createShip([5, 1, 1], 1)),
      traceShip(createShip([9, 9, 9], 2)),
      traceShip(createShip([], 2)),
    ];
    for (const { trace } of traces) {
      for (const step of trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('top k captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const topK = (values: string, k: number, mode: TopKMode) =>
      traceTopK(createTopK(values === '' ? [] : values.split(' '), k), mode);
    const merge = (...lists: string[][]) => traceMergeLists(createMergeLists(lists));
    const traces = [
      topK('5 2 8 1 9 3', 3, 'largest'),
      topK('4 1', 3, 'largest'),
      topK('', 3, 'largest'),
      topK('3 2 1 5 6 4', 2, 'kth'),
      topK('4 1', 3, 'kth'),
      topK('4 1 4 2 1 4 3 1 4', 2, 'frequent'),
      topK('9 9 9 1 2 1 3', 2, 'frequent'),
      topK('7 7 7', 2, 'frequent'),
      merge(['1', '5', '9'], ['2', '3', '8'], ['4', '6']),
      merge(['1'], [], ['2', '3']),
      merge([], []),
    ];
    for (const { trace } of traces) {
      for (const step of trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('tree DFS pattern captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const LEVELS = ['8', '3', '5', '6', '1', null, '9'];
    const runs: [(string | null)[], TreeDfsOperation][] = [
      [LEVELS, { type: 'pathSum', target: 12 }],
      [LEVELS, { type: 'pathSum', target: 22 }],
      [LEVELS, { type: 'pathSum', target: 13 }],
      [['5', '4'], { type: 'pathSum', target: 9 }],
      [[], { type: 'pathSum', target: 0 }],
      [LEVELS, { type: 'height' }],
      [[], { type: 'height' }],
      [['99', '98', null, '97', '96', '95', null, null, '94'], { type: 'diameter' }],
      [['1'], { type: 'diameter' }],
      [[], { type: 'diameter' }],
      [LEVELS, { type: 'lca', p: '6', q: '1' }],
      [LEVELS, { type: 'lca', p: '3', q: '1' }],
      [LEVELS, { type: 'lca', p: '1', q: '3' }],
      [LEVELS, { type: 'lca', p: '9', q: '9' }],
      [LEVELS, { type: 'lca', p: '6', q: '99' }],
      [[], { type: 'lca', p: '6', q: '9' }],
    ];
    const seen = new Set<string>();
    for (const [values, operation] of runs) {
      for (const step of traceTreeDfs(createBinaryTree(values), operation).trace.steps) {
        if ('key' in step.caption) {
          expect(CAPTIONS).toHaveProperty([step.caption.key]);
          seen.add(step.caption.key);
        }
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
    // These runs reach every caption the topic has, so none is left unused.
    const keys = Object.keys(CAPTIONS).filter((key) => key.startsWith('tdfs.'));
    expect([...seen].sort()).toEqual(keys.sort());
  });
});

describe('merge intervals captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const wide: [number, number][] = [
      [10, 14],
      [12, 16],
      [13, 15],
      [17, 20],
    ];
    const runs: [IntervalProblem, [number, number][], [number, number]?][] = [
      ['merge', wide],
      ['merge', [[17, 20], ...wide]],
      ['merge', [[10, 12]]],
      ['merge', []],
      ['rooms', wide],
      ['rooms', [...wide, [18, 19]]],
      ['keep', wide],
      ['keep', [[10, 12]]],
      ['insert', wide, [18, 19]],
      [
        'insert',
        [
          [10, 12],
          [13, 15],
          [16, 17],
          [19, 20],
        ],
        [14, 16],
      ],
      ['insert', [], [10, 12]],
      ['insert', [[10, 16]], [12, 14]],
      ['insert', [[12, 14]], [10, 16]],
    ];
    const seen = new Set<string>();
    const span = ([start, end]: [number, number]) => ({ start, end });
    const steps = runs.flatMap(([problem, pairs, added]) => {
      const model = createIntervals(problem, pairs.map(span), added && span(added));
      return [
        ...traceIntervals(model).trace.steps,
        ...(problem === 'merge' ? traceIntervals(model, 'sort').trace.steps : []),
      ];
    });
    for (const step of steps) {
      if ('key' in step.caption) {
        expect(CAPTIONS).toHaveProperty([step.caption.key]);
        seen.add(step.caption.key);
      }
      const text = captionText(step.caption);
      expect(text).not.toMatch(/\{\w+\}/);
      expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
    }
    const keys = Object.keys(CAPTIONS).filter((key) => key.startsWith('iv.'));
    expect([...seen].sort()).toEqual(keys.sort());
  });
});

describe('union-find captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const items = 'ABCDEFGH';
    const chain = createForest({ items, links: ['B-A', 'C-B', 'D-C', 'E-D', 'F-E', 'G-F'] });
    const places = Object.fromEntries(
      [...items].map((label, i) => [label, [(i % 4) / 3, i < 4 ? 0 : 1] as const]),
    );
    const graph = (edges: string[], directed = false) =>
      createGraph({ nodes: places, edges, directed });
    const graphs = [
      graph(['A-B', 'C-D', 'B-D', 'E-F', 'G-H', 'F-H', 'D-H', 'A-H', 'C-G']),
      graph(['A-B']),
      graph(['A-B'], true),
    ];
    const traces: Trace<unknown>[] = [
      ...(['find', 'findCompress'] as const).flatMap((type) =>
        ['A', 'B', 'G', 'Z'].map((a) => traceForest(chain, { type, a }).trace),
      ),
      ...(['union', 'unionByRank'] as const).flatMap((type) =>
        [
          ['G', 'H'],
          ['H', 'G'],
          ['A', 'G'],
          ['A', 'A'],
        ].map(([a, b]) => traceForest(chain, { type, a: a!, b: b! }).trace),
      ),
      traceForest(createForest({ items }), { type: 'unionByRank', a: 'A', b: 'B' }).trace,
      ...graphs.flatMap((model) => [
        traceGraph(model, { type: 'countGroups' }).trace,
        traceGraph(model, { type: 'extraEdge' }).trace,
      ]),
    ];
    const seen = new Set<string>();
    for (const step of traces.flatMap(({ steps }) => steps)) {
      if ('key' in step.caption) {
        expect(CAPTIONS).toHaveProperty([step.caption.key]);
        seen.add(step.caption.key);
      }
      const text = captionText(step.caption);
      expect(text).not.toMatch(/\{\w+\}/);
      expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
    }
    const keys = Object.keys(CAPTIONS).filter((key) => key.startsWith('uf.'));
    expect([...seen].sort()).toEqual(keys.sort());
  });
});

describe('backtracking captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const { board } = config.patterns.backtracking;
    const letters = ['', 'A', 'AB', 'ABC', 'ABCD'].map((word) => [...word]);
    const sums: [string[], number][] = [
      [['6', '2', '5', '3'], 8],
      [['1', '2', '3', '4'], 10],
      [['17', '18', '19', '20'], 74],
      [['9', '12'], 5],
      [['1', '2'], 0],
    ];
    const traces: Trace<unknown>[] = [
      ...letters.flatMap((items) => [
        traceChoices(createChoices('subsets', items), 'walk').trace,
        traceChoices(createChoices('subsets', items)).trace,
        traceChoices(createChoices('permutations', items)).trace,
      ]),
      ...sums.map(([items, target]) => traceChoices(createChoices('sum', items, target)).trace),
      ...Array.from(
        { length: board.max - board.min + 1 },
        (_, i) => traceQueens(createQueens(board.min + i)).trace,
      ),
    ];
    const seen = new Set<string>();
    for (const step of traces.flatMap(({ steps }) => steps)) {
      if ('key' in step.caption) {
        expect(CAPTIONS).toHaveProperty([step.caption.key]);
        seen.add(step.caption.key);
      }
      const text = captionText(step.caption);
      expect(text).not.toMatch(/\{\w+\}/);
      expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
    }
    const keys = Object.keys(CAPTIONS).filter((key) => key.startsWith('bt.'));
    expect([...seen].sort()).toEqual(keys.sort());
  });
});

describe('grid traversal captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const cell = { row: 0, col: 2 };
    const paint = (brush: 'wall' | 'start' | 'goal', row: number, col: number): GridOperation => ({
      type: 'paint',
      brush,
      cell: { row, col },
    });
    const runs: [GridProblem, string[], GridOperation?][] = [
      ['plain', ['...#', '.#..'], { type: 'links' }],
      ['plain', ['...#', '....'], { type: 'neighbours', cell }],
      ['fill', ['.S.#', '#...']],
      ['islands', ['..#.', '.##.']],
      ['islands', ['####']],
      ['maze', ['S....', '.###.', '..#..', '#.G.#']],
      ['maze', ['S.#G']],
      ['spread', ['S..S', '....']],
      ['spread', ['S.#.']],
      ['spread', ['SS#S']],
      ['spread', ['....']],
      ['fill', ['S...'], paint('wall', 0, 1)],
      ['fill', ['S...'], paint('wall', 0, 0)],
      ['fill', ['S...'], paint('start', 0, 0)],
      ['fill', ['S...'], paint('start', 0, 2)],
      ['maze', ['S..G'], paint('goal', 0, 2)],
      ['islands', ['#...'], paint('wall', 0, 0)],
      ['spread', ['S...'], paint('start', 0, 0)],
      ['spread', ['S...'], paint('start', 0, 1)],
    ];
    const seen = new Set<string>();
    for (const [problem, rows, operation] of runs) {
      for (const step of traceGrid(createGrid(problem, rows), operation).trace.steps) {
        if ('key' in step.caption) {
          expect(CAPTIONS).toHaveProperty([step.caption.key]);
          seen.add(step.caption.key);
        }
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
    const keys = Object.keys(CAPTIONS).filter((key) => key.startsWith('grid.'));
    expect([...seen].sort()).toEqual(keys.sort());
  });
});

describe('list reversal captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const runs: [string, ReversalOperation][] = [
      ['1 2 3 4 5', { type: 'reverseBetween', left: 1, right: 3 }],
      ['1 2 3 4', { type: 'reverseBetween', left: 0, right: 3 }],
      ['1 2 3', { type: 'reverseBetween', left: 1, right: 1 }],
      ['1 2 3', { type: 'reverseBetween', left: 2, right: 9 }],
      ['', { type: 'reverseBetween', left: 0, right: 1 }],
      ['1 2 3 4 5 6 7 8', { type: 'reverseGroups', k: 3 }],
      ['1 2 3 4', { type: 'reverseGroups', k: 2 }],
      ['1 2', { type: 'reverseGroups', k: 1 }],
      ['1 2 3 2 1', { type: 'palindrome' }],
      ['1 2 2 1', { type: 'palindrome' }],
      ['1 2 3 4 1', { type: 'palindrome' }],
      ['1', { type: 'palindrome' }],
    ];
    for (const [values, operation] of runs) {
      const model = createReversalList(values.split(' ').filter(Boolean));
      for (const step of traceReversal(model, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('fast and slow pointers captions', () => {
  it('fill every placeholder and fit the caption length', () => {
    const runs: [string, FastSlowOperation, number?][] = [
      ['1 2 3 4 5', { type: 'middle' }],
      ['1 2 3 4 5 6', { type: 'middle' }],
      ['1 2 3', { type: 'middle' }, 1],
      ['', { type: 'middle' }],
      ['1 2 3 4 5 6', { type: 'hasCycle' }, 2],
      ['1 2 3 4 5', { type: 'hasCycle' }],
      ['1 2 3 4 5 6 7', { type: 'cycleStart' }, 2],
      ['1 2 3', { type: 'cycleStart' }],
      ['1 2', { type: 'badLoop', loop: 5 }],
    ];
    for (const [values, operation, loop] of runs) {
      const model = createLoopList(values.split(' ').filter(Boolean), loop);
      for (const step of traceFastSlow(model, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('recursion captions', () => {
  it('has a caption for every key recursion uses, with every placeholder filled', () => {
    const functions: RecursiveFunction[] = ['fact', 'fib', 'fibMemo', 'broken'];
    for (const type of functions) {
      for (const n of [0, 1, 3, 99]) {
        for (const step of traceRecursion(createRecursion(), { type, n }).trace.steps) {
          if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
          const text = captionText(step.caption);
          expect(text).not.toMatch(/\{\w+\}/);
          expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
        }
      }
    }
  });
});

describe('linked-list captions', () => {
  it('has a caption for every key the operations use, with every placeholder filled', () => {
    const singly = (items: string[], hasTail = false) => createList(items, { hasTail });
    const doubly = (items: string[]) => createList(items, { kind: 'doubly' });
    const cases: [ListModel, ListOperation][] = [
      [singly(['1', '2']), { type: 'insertHead', value: '0' }],
      [singly([]), { type: 'insertHead', value: '0' }],
      [doubly(['1']), { type: 'insertHead', value: '0' }],
      [singly(['1', '2']), { type: 'insertTail', value: '3' }],
      [singly(['1'], true), { type: 'insertTail', value: '3' }],
      [singly([]), { type: 'insertTail', value: '3' }],
      [doubly(['1']), { type: 'insertTail', value: '3' }],
      [singly(['1', '2']), { type: 'insertAfter', target: '1', value: '3' }],
      [singly(['1', '2']), { type: 'insertAfter', target: '2', value: '3' }],
      [singly(['1']), { type: 'insertAfter', target: '9', value: '3' }],
      [doubly(['1', '2']), { type: 'insertAfter', target: '1', value: '3' }],
      [doubly(['1', '2']), { type: 'insertAfter', target: '2', value: '3' }],
      [doubly(['1', '2']), { type: 'insertBefore', target: '2', value: '3' }],
      [doubly(['1', '2']), { type: 'insertBefore', target: '1', value: '3' }],
      [doubly(['1']), { type: 'insertBefore', target: '9', value: '3' }],
      [singly(['1']), { type: 'insertBefore', target: '1', value: '3' }],
      [singly(['1', '2', '3']), { type: 'delete', value: '2' }],
      [singly(['1', '2']), { type: 'delete', value: '1' }],
      [singly(['1']), { type: 'delete', value: '1' }],
      [singly(['1', '2'], true), { type: 'delete', value: '2' }],
      [singly(['1']), { type: 'delete', value: '9' }],
      [singly([]), { type: 'delete', value: '9' }],
      [doubly(['1', '2', '3']), { type: 'delete', value: '2' }],
      [doubly(['1', '2']), { type: 'delete', value: '1' }],
      [doubly(['1', '2']), { type: 'delete', value: '2' }],
      [singly(['1']), { type: 'search', value: '1' }],
      [singly(['1']), { type: 'search', value: '9' }],
      [singly([]), { type: 'search', value: '9' }],
      [singly(['1']), { type: 'traverse' }],
      [singly([]), { type: 'traverse' }],
      [doubly(['1']), { type: 'traverseBackward' }],
      [singly(['1']), { type: 'traverseBackward' }],
      [singly(['1', '2']), { type: 'reverse' }],
      [singly(['1']), { type: 'reverse' }],
    ];
    for (const [model, operation] of cases) {
      for (const step of traceList(model, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        expect(captionText(step.caption)).not.toMatch(/\{\w+\}/);
      }
    }
  });
});

describe('hash-table captions', () => {
  it('has a caption for every key the operations use, with every placeholder filled', () => {
    const chained = (entries: Record<string, string>, size = 5) => createTable(entries, { size });
    const probed = (entries: Record<string, string>, removed: string[] = []) =>
      createTable(entries, { size: 5, strategy: 'probing', removed, loadLimit: 1 });
    const cases: [HashModel, HashOperation][] = [
      [chained({}), { type: 'put', key: 'Sid', value: '1' }],
      [chained({ Sid: '1', Jim: '2' }), { type: 'put', key: 'Kat', value: '3' }],
      [chained({ Sid: '1' }), { type: 'put', key: 'Sid', value: '3' }],
      [chained({ Ann: '1', Ben: '2', Mia: '3' }, 4), { type: 'put', key: 'Sid', value: '4' }],
      [createTable({ Sid: '1' }, { hashFunction: 'polynomial' }), { type: 'hash', key: 'Jim' }],
      [createTable({}, { hashFunction: 'length' }), { type: 'hash', key: 'Jim' }],
      [probed({ Sid: '1', Jim: '2' }), { type: 'put', key: 'Kat', value: '3' }],
      [probed({ Sid: '1', Jim: '2', Kat: '3' }, ['Jim']), { type: 'put', key: 'Leo', value: '4' }],
      [
        createTable({ Ann: '1', Ben: '2' }, { size: 2, strategy: 'probing', loadLimit: 5 }),
        { type: 'put', key: 'Sid', value: '3' },
      ],
      [
        createTable({ Sid: '1', Jim: '2', Ann: '3' }, { size: 4, strategy: 'probing' }),
        { type: 'put', key: 'Ben', value: '4' },
      ],
      [chained({ Sid: '1', Jim: '2' }), { type: 'get', key: 'Jim' }],
      [chained({ Sid: '1' }), { type: 'get', key: 'Kat' }],
      [chained({}), { type: 'get', key: 'Kat' }],
      [probed({ Sid: '1', Jim: '2', Kat: '3' }, ['Jim']), { type: 'get', key: 'Kat' }],
      [
        createTable({ Ann: '1', Ben: '2' }, { size: 2, strategy: 'probing' }),
        { type: 'get', key: 'Sid' },
      ],
      [chained({ Sid: '1' }), { type: 'remove', key: 'Sid' }],
      [chained({ Sid: '1' }), { type: 'remove', key: 'Kat' }],
      [probed({ Sid: '1' }), { type: 'remove', key: 'Sid' }],
    ];
    for (const [model, operation] of cases) {
      for (const step of traceHashTable(model, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        expect(captionText(step.caption)).not.toMatch(/\{\w+\}/);
      }
    }
  });
});

describe('Big O captions', () => {
  it('has a caption for every key the operations use, with every placeholder filled', () => {
    const operations: GrowthOperation[] = [
      { type: 'setN', n: 9 },
      { type: 'setN', n: 300 },
      { type: 'setN', n: 0 },
      ...CURVE_IDS.map((curve): GrowthOperation => ({ type: 'show', curve })),
      ...(['lookup', 'loop', 'nested', 'halving'] as const).map((sample): GrowthOperation => ({
        type: 'run',
        sample,
      })),
    ];
    for (const operation of operations) {
      for (const step of traceGrowth(createGrowth({ n: 30 }), operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        expect(captionText(step.caption)).not.toMatch(/\{\w+\}/);
      }
    }
  });
});

describe('tree captions', () => {
  it('has a caption for every key the tree operations use, with every placeholder filled', () => {
    const bst = createBst(['8', '3', '10', '1', '6', '14', '4']);
    const cases: [TreeModel, TreeOperation][] = [
      ...(
        ['parts', 'preorder', 'inorder', 'postorder', 'levelOrder', 'inorderIterative'] as const
      ).flatMap((type): [TreeModel, TreeOperation][] => [
        [createBinaryTree(['8', '3', '10', '1', '6', null, '14']), { type }],
        [createBinaryTree(['5', null, '9']), { type }],
        [createBinaryTree(), { type }],
      ]),
      [createBinaryTree(['1', '2', '3']), { type: 'add', value: '4' }],
      [createBinaryTree(['1', '2']), { type: 'add', value: '4' }],
      [createBinaryTree(), { type: 'add', value: '4' }],
      [
        createBinaryTree(Array.from({ length: 12 }, (_, i) => String(i))),
        { type: 'add', value: '4' },
      ],
      ...['6', '14', '7', '0', '99'].map((value): [TreeModel, TreeOperation] => [
        bst,
        { type: 'search', value },
      ]),
      [createBst(), { type: 'search', value: '7' }],
      ...['7', '6', '99'].map((value): [TreeModel, TreeOperation] => [
        bst,
        { type: 'insert', value },
      ]),
      [createBst(), { type: 'insert', value: '7' }],
      [createBst(Array.from({ length: 12 }, (_, i) => String(i))), { type: 'insert', value: '50' }],
      [bst, { type: 'min' }],
      [bst, { type: 'max' }],
      [createBst(), { type: 'min' }],
      [createBst(), { type: 'max' }],
      ...['1', '4', '10', '3', '8', '7'].map((value): [TreeModel, TreeOperation] => [
        bst,
        { type: 'delete', value },
      ]),
      [createBst(['5', '9']), { type: 'delete', value: '5' }],
      [createBst(['5', '3', '9', '7', '8']), { type: 'delete', value: '5' }],
      [createBst(), { type: 'delete', value: '5' }],
    ];
    for (const [tree, operation] of cases) {
      for (const step of traceTree(tree, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('heap captions', () => {
  it('has a caption for every key the heap uses, with every placeholder filled', () => {
    const heaps = [
      createHeap(['2', '4', '3', '9', '7', '8', '10']),
      createHeap(['9', '5', '7', '1'], { kind: 'max', heapify: true }),
      createHeap(['5']),
      createHeap(['5', '8']),
      createHeap(),
      createHeap(Array.from({ length: 12 }, (_, i) => String(i))),
    ];
    const operations: HeapOperation[] = [
      { type: 'order' },
      { type: 'family', index: 0 },
      { type: 'family', index: 1 },
      { type: 'family', index: 2 },
      { type: 'family', index: 20 },
      { type: 'insert', value: '1' },
      { type: 'insert', value: '50' },
      { type: 'extract' },
      { type: 'peek' },
      { type: 'build' },
      { type: 'build', values: ['9', '4', '7', '1', '8', '2', '5'], kind: 'max' },
    ];
    const cases: [HeapModel, HeapOperation][] = heaps.flatMap((heap) =>
      operations.map((operation): [HeapModel, HeapOperation] => [heap, operation]),
    );
    for (const [heap, operation] of cases) {
      for (const step of traceHeap(heap, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('heap sort captions', () => {
  it('has a caption for every key heap sort uses, with every placeholder filled', () => {
    const arrays = [
      createHeapSort(['4', '10', '3', '5', '1', '8', '7']),
      createHeapSort(['7', '6', '5', '4', '3', '2', '1']),
      createHeapSort(['2', '1']),
      createHeapSort(['5']),
      createHeapSort(),
    ];
    const operations: HeapSortOperation[] = [
      { type: 'sort' },
      { type: 'build' },
      { type: 'round' },
      { type: 'sort', values: ['3', '1', '3', '2', '1', '3', '2', '1'] },
    ];
    const check = (steps: readonly { caption: Parameters<typeof captionText>[0] }[]) => {
      for (const step of steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    };
    for (const array of arrays) {
      for (const operation of operations) check(traceHeapSort(array, operation).trace.steps);
      // Rounds after the build, and once everything is sorted.
      let model = traceHeapSort(array, { type: 'build' }).model;
      for (let i = 0; i <= array.items.length; i++) {
        const { trace, model: next } = traceHeapSort(model, { type: 'round' });
        check(trace.steps);
        model = next;
      }
    }
  });
});

describe('AVL captions', () => {
  it('has a caption for every key the AVL tree uses, with every placeholder filled', () => {
    const cases: [TreeModel, TreeOperation][] = [
      [createAvl(['30', '20']), { type: 'insert', value: '10' }],
      [createAvl(['10', '20']), { type: 'insert', value: '30' }],
      [createAvl(['30', '10']), { type: 'insert', value: '20' }],
      [createAvl(['10', '30']), { type: 'insert', value: '20' }],
      [createAvl(['20', '10', '30', '5', '15', '40']), { type: 'insert', value: '3' }],
      [createAvl(['20', '10', '30', '5', '15', '40', '3']), { type: 'insert', value: '1' }],
      [createAvl(['20', '10', '30', '5', '15', '40', '3']), { type: 'delete', value: '40' }],
      [
        createAvl(['5', '2', '8', '1', '3', '7', '10', '4', '6', '9', '11', '12']),
        { type: 'delete', value: '1' },
      ],
      [createAvl(['20', '10', '30', '5', '15', '25', '40', '35']), { type: 'delete', value: '30' }],
      [createAvl(['2', '1', '3']), { type: 'balances' }],
      [createBst(['1', '2', '3']), { type: 'balances' }],
      [createAvl(), { type: 'balances' }],
      [createAvl(['2']), { type: 'search', value: '2' }],
    ];
    for (const [tree, operation] of cases) {
      for (const step of traceTree(tree, operation).trace.steps) {
        if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
        const text = captionText(step.caption);
        expect(text).not.toMatch(/\{\w+\}/);
        expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
      }
    }
  });
});

describe('circular list and deque captions', () => {
  const check = (steps: readonly { caption: Caption }[]) => {
    for (const step of steps) {
      if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
      const text = captionText(step.caption);
      expect(text).not.toMatch(/\{\w+\}/);
      expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
    }
  };

  it('has a caption for every key the circular list uses', () => {
    const lists = [['12', '7', '30'], ['5'], []].map((values) =>
      createList(values, { circular: true }),
    );
    const operations: CircularOperation[] = [
      { type: 'insertHead', value: '4' },
      { type: 'insertTail', value: '9' },
      { type: 'delete', value: '12' },
      { type: 'delete', value: '30' },
      { type: 'delete', value: '7' },
      { type: 'delete', value: '5' },
      { type: 'delete', value: '99' },
      { type: 'search', value: '7' },
      { type: 'search', value: '99' },
      { type: 'traverse' },
      { type: 'rotate' },
    ];
    for (const list of lists as CircularModel[]) {
      for (const operation of operations) check(traceCircular(list, operation).trace.steps);
    }
  });

  it('has a caption for every key the deque uses', () => {
    const deques: DequeModel[] = [
      createQueue(['5', '8'], 6, { deque: true }),
      createQueue(['5', '8'], 6, { deque: true, head: 4 }),
      createQueue(['1', '2', '3'], 3, { deque: true }),
      createQueue([], 6, { deque: true }),
    ];
    const operations: DequeOperation[] = [
      { type: 'pushFront', value: '1' },
      { type: 'pushBack', value: '1' },
      { type: 'popFront' },
      { type: 'popBack' },
      { type: 'peekFront' },
      { type: 'peekBack' },
    ];
    for (const deque of deques) {
      for (const operation of operations) check(traceDeque(deque, operation).trace.steps);
    }
  });
});

describe('graph captions', () => {
  it('has a caption for every key the graph edits use, with every placeholder filled', () => {
    const square = createGraph({
      nodes: { A: [0.2, 0.2], B: [0.8, 0.2], C: [0.8, 0.8], D: [0.2, 0.8] },
      edges: ['A-B', 'B-C', 'A-D', 'C-D'],
    });
    const pair = createGraph({
      nodes: { A: [0, 0], B: [1, 1] },
      edges: ['A-B', 'B-A'],
      directed: true,
    });
    const full = createGraph({
      nodes: Object.fromEntries(
        [...'ABCDEFGHIJ'].map((label, i) => [label, [(i % 5) / 4, Math.floor(i / 5)] as const]),
      ),
    });
    const operations: GraphOperation[] = [
      { type: 'addNode', x: 0.5, y: 0.5 },
      { type: 'addNode', x: 0.21, y: 0.2 },
      { type: 'addEdge', from: 'A', to: 'C' },
      { type: 'addEdge', from: 'A', to: 'B' },
      { type: 'addEdge', from: 'A', to: 'A' },
      { type: 'addEdge', from: 'A', to: 'Z' },
      { type: 'removeNode', node: 'A' },
      { type: 'removeNode', node: 'C' },
      { type: 'removeEdge', from: 'A', to: 'B' },
      { type: 'removeEdge', from: 'A', to: 'C' },
      { type: 'moveNode', node: 'A', x: 0.5, y: 0.5 },
      { type: 'setWeight', from: 'A', to: 'B', weight: 5 },
      { type: 'setWeight', from: 'A', to: 'B', weight: 500 },
      { type: 'setDirected', directed: true },
      { type: 'setDirected', directed: false },
      { type: 'setWeighted', weighted: true },
      { type: 'setWeighted', weighted: false },
    ];
    const weighted = { ...square, weighted: true };
    for (const graph of [square, weighted, pair, full, createGraph()]) {
      for (const operation of operations) {
        for (const step of traceGraph(graph, operation).trace.steps) {
          if ('key' in step.caption) expect(CAPTIONS).toHaveProperty([step.caption.key]);
          const text = captionText(step.caption);
          expect(text).not.toMatch(/\{\w+\}/);
          expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
        }
      }
    }
  });
  it('has a caption for every key the graph topics use, with every placeholder filled', () => {
    const places = Object.fromEntries(
      [...'ABCDEFGHIJ'].map((label, i) => [label, [(i % 5) / 4, Math.floor(i / 5)] as const]),
    );
    const ring = createGraph({
      nodes: places,
      edges: ['A-B', 'A-C', 'B-D', 'C-D', 'C-E', 'D-F', 'E-F'],
    });
    // All ten vertices, every one reachable, for the longest lists and paths.
    const line = createGraph({
      nodes: places,
      edges: ['A-B', 'B-C', 'C-D', 'D-E', 'E-F', 'F-G', 'G-H', 'H-I', 'I-J', 'J-A'],
    });
    const apart = createGraph({ nodes: places, edges: ['A-B', 'C-D'] });
    const oneWay = createGraph({
      nodes: places,
      edges: ['A-B', 'B-C', 'C-A', 'C-D', 'B-D'],
      directed: true,
    });
    const tree = createGraph({ nodes: places, edges: ['A-B', 'A-C'] });
    const dag = createGraph({ nodes: places, edges: ['A-B', 'A-C', 'B-D', 'C-D'], directed: true });
    const weighted = createGraph({ nodes: places, edges: ['A-B:99', 'B-C:12'], weighted: true });
    // Weighted, so Dijkstra relaxes, keeps and skips; and with a negative edge, settles too soon.
    const roads = createGraph({
      nodes: places,
      edges: ['A-B:4', 'A-C:1', 'B-C:2', 'B-D:5', 'C-E:9', 'D-E:3', 'D-F:6', 'E-F:3'],
      weighted: true,
    });
    const negative = createGraph({
      nodes: places,
      edges: ['A-B:2', 'A-C:4', 'C-B:-3'],
      weighted: true,
      directed: true,
    });
    // Every vertex waits on another, so Kahn's algorithm can't start; and one with 3 edges in.
    const three = { A: [0, 0], B: [0.5, 0.5], C: [1, 1] } as const;
    const loop = createGraph({ nodes: three, edges: ['A-B', 'B-C', 'C-A'], directed: true });
    const chain = createGraph({ nodes: three, edges: ['A-B', 'B-C'], directed: true });
    const fan = createGraph({ nodes: places, edges: ['A-D', 'B-D', 'C-D'], directed: true });
    const pair = createGraph({ nodes: { A: [0, 0], B: [1, 1] }, edges: ['A-B'] });
    const operations: GraphOperation[] = [
      { type: 'parts' },
      { type: 'neighbours', from: 'A' },
      { type: 'neighbours', from: 'J' },
      { type: 'degrees' },
      { type: 'adjacencyList' },
      { type: 'adjacencyMatrix' },
      { type: 'walk', through: ['A', 'B', 'C', 'A'] },
      { type: 'walk', through: ['A', 'B', 'D', 'F'] },
      { type: 'walk', through: ['A', 'B'] },
      { type: 'walk', through: ['A', 'B', 'A'] },
      { type: 'walk', through: ['A', 'J'] },
      { type: 'walk', through: ['A'] },
      { type: 'bfs', from: 'A' },
      { type: 'bfs', from: 'J' },
      { type: 'bfs', from: 'Z' },
      { type: 'path', from: 'A', to: 'F' },
      { type: 'path', from: 'A', to: 'B' },
      { type: 'path', from: 'A', to: 'A' },
      { type: 'path', from: 'A', to: 'J' },
      { type: 'path', from: 'A', to: 'E' },
      { type: 'levels', from: 'A' },
      { type: 'levels', from: 'J' },
      { type: 'bfsTree', from: 'A' },
      { type: 'dfs', from: 'A' },
      { type: 'dfsIterative', from: 'A' },
      { type: 'dfsIterative', from: 'J' },
      { type: 'cycle' },
      { type: 'components' },
      { type: 'inDegrees' },
      { type: 'topoSort' },
      { type: 'distanceTable', from: 'A' },
      { type: 'dijkstra', from: 'A' },
      { type: 'dijkstra', from: 'J' },
      { type: 'cheapestPath', from: 'A', to: 'F' },
      { type: 'cheapestPath', from: 'A', to: 'J' },
      { type: 'readPath', from: 'A', to: 'C' },
      { type: 'prim', from: 'A' },
      { type: 'prim', from: 'J' },
      { type: 'kruskal' },
    ];
    // Minimum spanning trees: connected, so both finish (with a skip each); a star, for the longest
    // list on offer; and one vertex on its own.
    const network = createGraph({
      nodes: {
        A: [0.06, 0.5],
        B: [0.36, 0.08],
        C: [0.36, 0.92],
        D: [0.66, 0.08],
        E: [0.66, 0.92],
        F: [0.94, 0.5],
      },
      edges: ['A-B:4', 'A-C:2', 'B-C:1', 'B-D:5', 'C-D:8', 'C-E:10', 'D-E:2', 'D-F:6', 'E-F:3'],
      weighted: true,
    });
    const star = createGraph({
      nodes: places,
      edges: [...'BCDEFGHIJ'].map((label) => `A-${label}:99`),
      weighted: true,
    });
    const alone = createGraph({ nodes: { A: [0.5, 0.5] }, weighted: true });
    const keys = new Set<string>();
    for (const graph of [
      ring,
      line,
      apart,
      oneWay,
      tree,
      dag,
      weighted,
      roads,
      negative,
      loop,
      chain,
      fan,
      pair,
      network,
      star,
      alone,
      createGraph(),
    ]) {
      for (const operation of operations) {
        for (const step of traceGraph(graph, operation).trace.steps) {
          if ('key' in step.caption) {
            expect(CAPTIONS).toHaveProperty([step.caption.key]);
            keys.add(step.caption.key);
          }
          const text = captionText(step.caption);
          expect(text).not.toMatch(/\{\w+\}/);
          expect(text.replaceAll('**', '').length).toBeLessThanOrEqual(180);
        }
      }
    }
    // Every graph caption this step added is reached by some graph above.
    const unused = Object.keys(CAPTIONS).filter(
      (key) =>
        (/^graph\.(empty|parts|neighbours|degree|list|matrix|walk|bfs|path|levels|tree|dfs|iter|cycle|comp)/.test(
          key,
        ) ||
          /^(topo|dij|mst)\./.test(key)) &&
        !keys.has(key),
    );
    expect(unused).toEqual([]);
  });
});
