/**
 * The structures lessons can drive, by name: how to set one up from recipe input, how to draw it
 * at rest, and which operations exist. Recipe input is untrusted data, so every input is checked
 * here and a bad one is a CompileError naming the segment.
 */
import type { Caption, Counters, Scene, Step, Trace } from '../core/types';
import {
  bracketsToScene,
  createBrackets,
  createStack,
  describeBrackets,
  describeStack,
  stackToScene,
  traceBrackets,
  traceStack,
  type BracketsModel,
  type StackModel,
} from '../structures/stack';
import {
  arrayToScene,
  createArray,
  describeArray,
  traceArray,
  type ArrayAddresses,
  type ArrayModel,
} from '../structures/array';
import { config } from '@/config';

import {
  choicesToScene,
  createChoices,
  createGrid,
  createQueens,
  describeChoices,
  describeQueens,
  queensToScene,
  traceChoices,
  traceQueens,
  type ChoiceModel,
  type ChoiceProblem,
  type QueensModel,
  createHashMapArray,
  createIntervals,
  createLoopList,
  createPeakArray,
  createReversalList,
  createRotatedArray,
  createShip,
  describeShip,
  rotatedToScene,
  shipToScene,
  createPrefixArray,
  createStackArray,
  createPointerArray,
  createWindowArray,
  describeGrid,
  describeIntervals,
  describePattern,
  gridToScene,
  hashMapToScene,
  intervalsToScene,
  lettersOf,
  monoToScene,
  prefixToScene,
  traceHashMap,
  traceFastSlow,
  traceGrid,
  traceIntervals,
  traceMono,
  tracePeak,
  tracePrefix,
  traceReversal,
  traceRotated,
  traceShip,
  type Cell,
  type GridBrush,
  type GridModel,
  type GridProblem,
  type IntervalProblem,
  type IntervalsModel,
  type ShipModel,
  type Span,
  type HashMapModel,
  pointerToScene,
  tracePointers,
  traceWindow,
  windowToScene,
  type WindowModel,
} from '../algorithms/patterns';
import {
  createSortedArray,
  describeSearch,
  searchToScene,
  traceSearch,
} from '../algorithms/searching';
import {
  createMergeArray,
  createSortArray,
  describeMerge,
  describeSort,
  mergeToScene,
  traceMergeSort,
  type MergeModel,
  SORT_ALGORITHMS,
  sortToScene,
  traceSort,
  type SortAlgorithm,
} from '../algorithms/sorting';
import {
  createKnapsack,
  createLcs,
  createStairs,
  describeDp,
  dpToScene,
  traceKnapsack,
  traceLcs,
  traceStairs,
  type KnapsackModel,
  type LcsModel,
  type StairsModel,
} from '../algorithms/dynamic-programming';
import {
  CURVE_IDS,
  createGrowth,
  describeGrowth,
  growthToScene,
  SAMPLES,
  traceGrowth,
  type CurveId,
  type GrowthModel,
  type SampleId,
} from '../foundations/big-o';
import {
  createRecursion,
  describeRecursion,
  recursionToScene,
  traceRecursion,
  type RecursionModel,
  type RecursiveFunction,
} from '../foundations/recursion';
import {
  createTable,
  describeHashTable,
  hashToScene,
  traceHashTable,
  keyProblem,
  type HashFunctionId,
  type HashModel,
  type HashStrategy,
} from '../structures/hash-table';
import {
  createList,
  describeList,
  listToScene,
  traceCircular,
  traceList,
  type ListKind,
  type ListModel,
} from '../structures/linked-list';
import {
  createGraph,
  describeGraph,
  graphToScene,
  traceGraph,
  type GraphModel,
  type GraphSpec,
} from '../structures/graph';
import {
  createForest,
  describeForest,
  forestToScene,
  traceForest,
  type ForestModel,
} from '../structures/union-find';
import {
  createHeap,
  createHeapSort,
  createMergeLists,
  createTopK,
  describeHeap,
  describeTopK,
  heapToScene,
  mergeListsToScene,
  topKToScene,
  traceHeap,
  traceHeapSort,
  traceMergeLists,
  traceTopK,
  type HeapKind,
  type HeapModel,
  type MergeListsModel,
  type TopKMode,
  type TopKModel,
} from '../structures/heap';
import {
  createAvl,
  createBinaryTree,
  createBst,
  describeTree,
  traceTree,
  traceTreeDfs,
  treeDfsToScene,
  treeToScene,
  type TreeModel,
} from '../structures/tree';
import {
  createQueue,
  describeQueue,
  queueToScene,
  traceDeque,
  traceQueue,
  type QueueMode,
  type QueueModel,
} from '../structures/queue';

export class CompileError extends Error {
  constructor(
    /** What's wrong, e.g. 'Unknown operation "stack.shuffle"'. */
    readonly reason: string,
    /** Where in the recipe, e.g. "segments[4]". */
    readonly at: string,
  ) {
    super(`${at}: ${reason}`);
    this.name = 'CompileError';
  }
}

export type StructureDefinition<Model> = {
  create: (input: unknown, at: string) => Model;
  /** The structure at rest, with no highlights (for 'say' and 'interactive' steps). */
  toScene: (model: Model) => Scene;
  describe: (scene: Scene) => string;
  operations: Readonly<
    Record<string, (model: Model, input: unknown, at: string) => { trace: Trace; model: Model }>
  >;
};

const ZERO_COUNTERS: Counters = { comparisons: 0, swaps: 0, reads: 0, writes: 0 };

/**
 * A step showing a structure at rest with a caption: a lesson's 'say' step, or the sandbox after
 * an undo or a preset. Counters carry on from the step before, if any.
 */
export function restingStep(
  definition: StructureDefinition<unknown>,
  model: unknown,
  caption: Caption,
  counters: Counters = ZERO_COUNTERS,
): Step {
  const scene = definition.toScene(model);
  return { scene, caption, counters, a11y: definition.describe(scene) };
}

/* Input checks --------------------------------------------------------------------------------- */

function record(input: unknown, at: string): Record<string, unknown> {
  if (input === undefined) return {};
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new CompileError('Input must be an object', at);
  }
  return input as Record<string, unknown>;
}

function text(input: Record<string, unknown>, key: string, at: string): string {
  const value = input[key];
  if (typeof value !== 'string' || value.length === 0) {
    throw new CompileError(`"${key}" must be a non-empty string`, at);
  }
  return value;
}

function optionalTextList(input: Record<string, unknown>, key: string, at: string): string[] {
  const value = input[key];
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string')) {
    throw new CompileError(`"${key}" must be a list of strings`, at);
  }
  return value;
}

function optionalWholeNumber(
  input: Record<string, unknown>,
  key: string,
  at: string,
): number | undefined {
  const value = input[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new CompileError(`"${key}" must be a whole number`, at);
  }
  return value;
}

function wholeNumber(input: Record<string, unknown>, key: string, at: string): number {
  const value = optionalWholeNumber(input, key, at);
  if (value === undefined) throw new CompileError(`"${key}" is required`, at);
  return value;
}

/** Turns a model error (e.g. a capacity out of range) into a CompileError for this segment. */
function atSegment<T>(at: string, build: () => T): T {
  try {
    return build();
  } catch (error) {
    if (error instanceof RangeError) throw new CompileError(error.message, at);
    throw error;
  }
}

/* Structures ------------------------------------------------------------------------------------ */

const stack: StructureDefinition<StackModel> = {
  /** { values?: string[] (bottom first), capacity?: number } */
  create: (input, at) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    const capacity = optionalWholeNumber(fields, 'capacity', at);
    return atSegment(at, () => createStack(values, capacity));
  },
  toScene: (model) => stackToScene(model),
  describe: describeStack,
  operations: {
    push: (model, input, at) =>
      traceStack(model, { type: 'push', value: text(record(input, at), 'value', at) }),
    pop: (model) => traceStack(model, { type: 'pop' }),
    peek: (model) => traceStack(model, { type: 'peek' }),
    clear: (model) => traceStack(model, { type: 'clear' }),
  },
};

/** The bracket checker: an expression read left to right with a stack of open brackets. */
const brackets: StructureDefinition<BracketsModel> = {
  /** { expression: string } */
  create: (input, at) => {
    const expression = text(record(input, at), 'expression', at);
    return atSegment(at, () => createBrackets(expression));
  },
  toScene: (model) => bracketsToScene(model),
  describe: describeBrackets,
  operations: {
    /**
     * Checks the current expression, or `{ expression }` when given: the sandbox's checker
     * runs whatever the learner typed. Lessons set the expression up first and pass nothing.
     */
    check: (model, input, at) => {
      const fields = record(input, at);
      if (fields.expression === undefined) return traceBrackets(model);
      const expression = text(fields, 'expression', at);
      return traceBrackets(atSegment(at, () => createBrackets(expression)));
    },
  },
};

/** The queue: a row of slots, circular (the default) or a plain array (`mode: 'naive'`). */
const QUEUE_MODES: readonly QueueMode[] = ['circular', 'naive'];
const queue: StructureDefinition<QueueModel> = {
  /** { values?: string[] (front first), capacity?: number, head?: number, mode?: 'circular' | 'naive' } */
  create: (input, at) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    const capacity = optionalWholeNumber(fields, 'capacity', at);
    const head = optionalWholeNumber(fields, 'head', at);
    const mode = fields.mode;
    if (mode !== undefined && !QUEUE_MODES.includes(mode as QueueMode)) {
      throw new CompileError(`"mode" must be one of ${QUEUE_MODES.join(', ')}`, at);
    }
    return atSegment(at, () =>
      createQueue(values, capacity, {
        ...(head === undefined ? {} : { head }),
        ...(mode === undefined ? {} : { mode: mode as QueueMode }),
      }),
    );
  },
  toScene: (model) => queueToScene(model),
  describe: describeQueue,
  operations: {
    enqueue: (model, input, at) =>
      traceQueue(model, { type: 'enqueue', value: text(record(input, at), 'value', at) }),
    dequeue: (model) => traceQueue(model, { type: 'dequeue' }),
    front: (model) => traceQueue(model, { type: 'front' }),
    clear: (model) => traceQueue(model, { type: 'clear' }),
  },
};

/** The array: a dynamic array that grows when it's full. */
const array: StructureDefinition<ArrayModel> = {
  /** { values?: string[], capacity?: number, addresses?: { base: number, stride: number } } */
  create: (input, at) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    const capacity = optionalWholeNumber(fields, 'capacity', at);
    const addresses =
      fields.addresses === undefined ? undefined : addressesFrom(fields.addresses, at);
    return atSegment(at, () =>
      createArray(values, capacity, addresses === undefined ? {} : { addresses }),
    );
  },
  toScene: (model) => arrayToScene(model),
  describe: describeArray,
  operations: {
    get: (model, input, at) =>
      traceArray(model, { type: 'get', index: wholeNumber(record(input, at), 'index', at) }),
    set: (model, input, at) => {
      const fields = record(input, at);
      return traceArray(model, {
        type: 'set',
        index: wholeNumber(fields, 'index', at),
        value: text(fields, 'value', at),
      });
    },
    push: (model, input, at) =>
      traceArray(model, { type: 'push', value: text(record(input, at), 'value', at) }),
    insert: (model, input, at) => {
      const fields = record(input, at);
      return traceArray(model, {
        type: 'insert',
        index: wholeNumber(fields, 'index', at),
        value: text(fields, 'value', at),
      });
    },
    removeAt: (model, input, at) =>
      traceArray(model, { type: 'removeAt', index: wholeNumber(record(input, at), 'index', at) }),
    search: (model, input, at) =>
      traceArray(model, { type: 'search', value: text(record(input, at), 'value', at) }),
    traverse: (model) => traceArray(model, { type: 'traverse' }),
  },
};

/**
 * A sorted array to binary search: one slot per value, values that are numbers. It may be
 * unsorted on purpose, to show what binary search gets wrong then.
 */
const sortedArray: StructureDefinition<ArrayModel> = {
  /** { values?: string[] } */
  create: (input, at) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createSortedArray(values));
  },
  toScene: (model) => searchToScene(model),
  describe: describeSearch,
  operations: {
    binarySearch: (model, input, at) =>
      traceSearch(model, { type: 'binarySearch', value: text(record(input, at), 'value', at) }),
    findFirst: (model, input, at) =>
      traceSearch(model, { type: 'findFirst', value: text(record(input, at), 'value', at) }),
    findLast: (model, input, at) =>
      traceSearch(model, { type: 'findLast', value: text(record(input, at), 'value', at) }),
  },
};

/**
 * A sort: an array of numbers (a value may carry a letter tag, "5a", to tell equal values
 * apart) and one operation, sort. Bubble, selection and insertion sort are one structure each,
 * so each keeps the room its pointers or held key need.
 */
function sortStructure(algorithm: SortAlgorithm): StructureDefinition<ArrayModel> {
  const create = (input: unknown, at: string) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createSortArray(values));
  };
  return {
    /** { values?: string[] } */
    create,
    toScene: (model) => sortToScene(algorithm)(model),
    describe: describeSort,
    operations: {
      /**
       * Sorts the current array, or `{ values }` when given: the sandbox sorts whatever the
       * learner typed. Lessons set the array up first, and may pass `{ from }` to carry on
       * after rounds an earlier `pass` showed.
       */
      sort: (model, input, at) => {
        const fields = record(input, at);
        const array = fields.values === undefined ? model : create(fields, at);
        return traceSort(array, algorithm, { from: roundsDone(fields, array, at) });
      },
      /** One round (a pass, or placing one item) after `{ from }` rounds already done. */
      pass: (model, input, at) =>
        traceSort(model, algorithm, { from: roundsDone(record(input, at), model, at), rounds: 1 }),
      // Quick sort can also pick a random pivot for each range.
      ...(algorithm === 'quick-sort'
        ? {
            sortRandom: (model: ArrayModel, input: unknown, at: string) => {
              const fields = record(input, at);
              const array = fields.values === undefined ? model : create(fields, at);
              return traceSort(array, algorithm, { pivot: 'random' });
            },
          }
        : {}),
    },
  };
}

/** Merge sort: an array of numbers ("5a" tags equal values) over its split levels. */
const mergeSortStructure: StructureDefinition<MergeModel> = {
  /** { values?: string[] } */
  create: (input, at) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createMergeArray(values));
  },
  toScene: (model) => mergeToScene(model),
  describe: describeMerge,
  operations: {
    /**
     * Sorts the current array, or `{ values }` (the sandbox's typed numbers). `{ depth: 1 }`
     * splits once and merges the two halves as they are, for a lesson on merging.
     */
    sort: (model, input, at) => {
      const fields = record(input, at);
      const array =
        fields.values === undefined
          ? model
          : atSegment(at, () => createMergeArray(optionalTextList(fields, 'values', at)));
      const depth = optionalWholeNumber(fields, 'depth', at);
      if (depth !== undefined && depth < 1)
        throw new CompileError('"depth" must be at least 1', at);
      return traceMergeSort(array, depth === undefined ? {} : { depth });
    },
  },
};

/** Dynamic programming: climbing stairs (n stairs), worked out three ways on one table. */
const dpStairs: StructureDefinition<StairsModel> = {
  /** { n: number } */
  create: (input, at) => {
    const n = wholeNumber(record(input, at), 'n', at);
    return atSegment(at, () => createStairs(n));
  },
  toScene: (model) => dpToScene(model),
  describe: describeDp,
  operations: {
    naive: (model) => traceStairs(model, { type: 'naive' }),
    memo: (model) => traceStairs(model, { type: 'memo' }),
    tabulate: (model) => traceStairs(model, { type: 'tabulate' }),
    /** A fresh table for `{ n }` stairs (the sandbox's slider). */
    setN: (model, input, at) => {
      const n = wholeNumber(record(input, at), 'n', at);
      atSegment(at, () => createStairs(n));
      return traceStairs(model, { type: 'setN', n });
    },
  },
};

/** Dynamic programming: the 0/1 knapsack, items × capacity. */
const dpKnapsack: StructureDefinition<KnapsackModel> = {
  /** { items: { weight: number, value: number }[], capacity: number } */
  create: (input, at) => {
    const fields = record(input, at);
    const { items } = fields;
    const isItem = (item: unknown) =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as { weight?: unknown }).weight === 'number' &&
      typeof (item as { value?: unknown }).value === 'number';
    if (!Array.isArray(items) || !items.every(isItem)) {
      throw new CompileError('"items" must be a list of { weight, value }', at);
    }
    const capacity = wholeNumber(fields, 'capacity', at);
    return atSegment(at, () =>
      createKnapsack(items as { weight: number; value: number }[], capacity),
    );
  },
  toScene: (model) => dpToScene(model),
  describe: describeDp,
  operations: {
    solve: (model) => traceKnapsack(model, { type: 'solve' }),
    pick: (model) => traceKnapsack(model, { type: 'pick' }),
    /** The same items, empty, for `{ capacity }` (the sandbox's slider). */
    setCapacity: (model, input, at) => {
      const capacity = wholeNumber(record(input, at), 'capacity', at);
      atSegment(at, () => createKnapsack(model.items, capacity));
      return traceKnapsack(model, { type: 'setCapacity', capacity });
    },
  },
};

/** Dynamic programming: the longest common subsequence of two words. */
const dpLcs: StructureDefinition<LcsModel> = {
  /** { a: string, b: string } */
  create: (input, at) => {
    const fields = record(input, at);
    const [a, b] = [text(fields, 'a', at), text(fields, 'b', at)];
    return atSegment(at, () => createLcs(a, b));
  },
  toScene: (model) => dpToScene(model),
  describe: describeDp,
  operations: {
    /** Fills the table for the current words, or for `{ a, b }` (the sandbox's typed words). */
    solve: (model, input, at) => {
      const fields = record(input, at);
      if (fields.a === undefined && fields.b === undefined) {
        return traceLcs(model, { type: 'solve' });
      }
      const [a, b] = [text(fields, 'a', at), text(fields, 'b', at)];
      atSegment(at, () => createLcs(a, b));
      return traceLcs(model, { type: 'solve', a, b });
    },
    read: (model) => traceLcs(model, { type: 'read' }),
  },
};

/** Two pointers: an array of values, worked on from both ends or at two speeds. */
const twoPointers: StructureDefinition<ArrayModel> = {
  /** { values?: string[] } */
  create: (input, at) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createPointerArray(values));
  },
  toScene: (model) => pointerToScene(model),
  describe: describePattern,
  operations: {
    reverse: (model) => tracePointers(model, { type: 'reverse' }),
    /** { value }: the target sum (the sandbox's value field). */
    pairSum: (model, input, at) => {
      const value = text(record(input, at), 'value', at);
      const target = Number(value);
      if (!Number.isInteger(target)) throw new CompileError('"value" must be a whole number', at);
      return tracePointers(model, { type: 'pairSum', target });
    },
    removeDuplicates: (model) => tracePointers(model, { type: 'removeDuplicates' }),
  },
};

/**
 * A sliding window over an array, with a fixed window size k. Each operation also takes
 * `{ values }`, the sandbox's typed numbers, keeping k.
 */
const slidingWindow: StructureDefinition<WindowModel> = (() => {
  const create = (input: unknown, at: string) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    const k = optionalWholeNumber(fields, 'k', at);
    if (k !== undefined && (k < 1 || k > Math.max(values.length, 1))) {
      throw new CompileError(`"k" must be 1–${Math.max(values.length, 1)}`, at);
    }
    return atSegment(at, () => createWindowArray(values, k));
  };
  const using = (model: WindowModel, input: unknown, at: string) => {
    const fields = record(input, at);
    if (fields.values === undefined) return model;
    const values = optionalTextList(fields, 'values', at);
    return atSegment(at, () => createWindowArray(values, model.k));
  };
  return {
    /** { values?: string[], k?: number } */
    create,
    toScene: (model) => windowToScene(model),
    describe: describePattern,
    operations: {
      maxSum: (model, input, at) => traceWindow(using(model, input, at), { type: 'maxSum' }),
      windowMax: (model, input, at) => traceWindow(using(model, input, at), { type: 'windowMax' }),
      longestUnique: (model, input, at) =>
        traceWindow(using(model, input, at), { type: 'longestUnique' }),
      widen: (model) => traceWindow(model, { type: 'setWindow', k: model.k + 1 }),
      narrow: (model) => traceWindow(model, { type: 'setWindow', k: model.k - 1 }),
    },
  };
})();

/**
 * Hash map lookups: numbers for pair sum, one word for first unique character, or two words for
 * the anagram check. Each operation also takes the sandbox's typed input in place of the model's.
 */
const hashMapLookups: StructureDefinition<HashMapModel> = (() => {
  const { maxWordLength } = config.patterns.hashMap;
  const word = (fields: Record<string, unknown>, key: string, at: string) => {
    const value = text(fields, key, at);
    if (!/^[A-Za-z]+$/.test(value) || value.length > maxWordLength) {
      throw new CompileError(`"${key}" must be 1–${maxWordLength} letters`, at);
    }
    return lettersOf(value);
  };
  const create = (input: unknown, at: string) => {
    const fields = record(input, at);
    if (fields.a !== undefined || fields.b !== undefined) {
      return createHashMapArray(word(fields, 'a', at), word(fields, 'b', at));
    }
    if (fields.word !== undefined) return createHashMapArray(word(fields, 'word', at));
    return atSegment(at, () => createHashMapArray(optionalTextList(fields, 'values', at)));
  };
  /** The model, or a fresh one from typed input when the operation was given any. */
  const using = (model: HashMapModel, input: unknown, at: string, typed: readonly string[]) => {
    const fields = record(input, at);
    return typed.some((key) => fields[key] !== undefined) ? create(input, at) : model;
  };
  return {
    /** { values?: string[] } | { word: string } | { a: string, b: string } */
    create,
    toScene: (model) => hashMapToScene(model),
    describe: describePattern,
    operations: {
      /** { value }: the target sum; with { values }, on those numbers instead. */
      pairSum: (model, input, at) => {
        const fields = record(input, at);
        const target = Number(text(fields, 'value', at));
        if (!Number.isInteger(target)) {
          throw new CompileError('"value" must be a whole number', at);
        }
        return traceHashMap(using(model, { values: fields.values }, at, ['values']), {
          type: 'pairSum',
          target,
        });
      },
      /** With { a, b }, on those two words instead. */
      anagram: (model, input, at) =>
        traceHashMap(using(model, input, at, ['a', 'b']), { type: 'anagram' }),
      /** With { word }, on that word instead. */
      firstUnique: (model, input, at) =>
        traceHashMap(using(model, input, at, ['word']), { type: 'firstUnique' }),
    },
  };
})();

/**
 * Modified binary search, rotated: numbers sorted (each once) then rotated left by `rotation`.
 * Each operation also takes the sandbox's typed numbers and rotation, and runs on those.
 */
const rotatedSearch: StructureDefinition<ArrayModel> = (() => {
  const create = (input: unknown, at: string) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    const rotation = optionalWholeNumber(fields, 'rotation', at) ?? 0;
    return atSegment(at, () => createRotatedArray(values, rotation));
  };
  const arrayFor = (model: ArrayModel, fields: Record<string, unknown>, at: string) =>
    fields.values === undefined ? model : create(fields, at);
  return {
    /** { values?: string[], rotation?: number } */
    create,
    toScene: rotatedToScene,
    describe: describeSearch,
    operations: {
      /** { value: string, values?, rotation? } */
      search: (model, input, at) => {
        const fields = record(input, at);
        const target = Number(text(fields, 'value', at));
        if (!Number.isFinite(target)) throw new CompileError('"value" must be a number', at);
        return traceRotated(arrayFor(model, fields, at), { type: 'search', target });
      },
      whichHalf: (model) => traceRotated(model, { type: 'whichHalf' }),
    },
  };
})();

/** Modified binary search, find a peak: numbers as given. */
const findPeak: StructureDefinition<ArrayModel> = {
  /** { values?: string[] } */
  create: (input, at) =>
    atSegment(at, () => createPeakArray(optionalTextList(record(input, at), 'values', at))),
  toScene: rotatedToScene,
  describe: describeSearch,
  operations: {
    /** { values? }: on those numbers instead. */
    findPeak: (model, input, at) => {
      const fields = input === undefined ? {} : record(input, at);
      const values = optionalTextList(fields, 'values', at);
      return tracePeak(
        fields.values === undefined ? model : atSegment(at, () => createPeakArray(values)),
      );
    },
  },
};

/** Modified binary search on the answer: ship weights, in order, within a number of days. */
const shipCapacity: StructureDefinition<ShipModel> = (() => {
  const create = (input: unknown, at: string) => {
    const fields = record(input, at);
    const weights = optionalTextList(fields, 'weights', at).map(Number);
    if (!weights.every((weight) => Number.isInteger(weight) && weight > 0)) {
      throw new CompileError('"weights" must be whole numbers above 0', at);
    }
    const days = optionalWholeNumber(fields, 'days', at) ?? 1;
    if (days < 1) throw new CompileError('"days" must be at least 1', at);
    return createShip(weights, days);
  };
  return {
    /** { weights?: string[], days?: number } */
    create,
    toScene: (model) => shipToScene(model),
    describe: describeShip,
    operations: {
      /** { weights?, days? }: on those instead. */
      shipCapacity: (model, input, at) => {
        const fields = input === undefined ? {} : record(input, at);
        return traceShip(fields.weights === undefined ? model : create(fields, at));
      },
    },
  };
})();

/** A start and an end from recipe input: [3, 5]. The engine checks they make an interval. */
function spanFrom(value: unknown, key: string, at: string): Span {
  const [start, end, ...rest] = Array.isArray(value) ? (value as unknown[]) : [];
  if (typeof start !== 'number' || typeof end !== 'number' || rest.length > 0) {
    throw new CompileError(`"${key}" takes a start and an end, like [3, 5]`, at);
  }
  return { start, end };
}

/**
 * Merge intervals: one structure per problem, each with its own result lanes. `run` is the
 * problem's operation, which also takes the sandbox's typed `intervals` (and the `added` one to
 * insert) and runs on those.
 */
function intervalStructure(
  problem: IntervalProblem,
  run: string,
): StructureDefinition<IntervalsModel> {
  const create = (input: unknown, at: string) => {
    const fields = record(input, at);
    const list = fields.intervals ?? [];
    if (!Array.isArray(list)) throw new CompileError('"intervals" must be a list', at);
    const spans = list.map((span) => spanFrom(span, 'intervals', at));
    const added = fields.added === undefined ? undefined : spanFrom(fields.added, 'added', at);
    return atSegment(at, () => createIntervals(problem, spans, added));
  };
  return {
    /** { intervals?: [start, end][], added?: [start, end] } */
    create,
    toScene: (model) => intervalsToScene(model),
    describe: describeIntervals,
    operations: {
      [run]: (model, input, at) =>
        traceIntervals(record(input, at).intervals === undefined ? model : create(input, at)),
      // Merge can also stop after its first half.
      ...(problem === 'merge'
        ? { sort: (model: IntervalsModel) => traceIntervals(model, 'sort') }
        : {}),
    },
  };
}

const GRID_BRUSHES: readonly GridBrush[] = ['wall', 'start', 'goal'];

/**
 * A grid, one structure per problem. `run` is the problem's operation; `paint` is the sandbox
 * editor's change to one cell. A `plain` grid has nothing to solve: it shows the grid as a graph.
 */
function gridStructure(problem: GridProblem, run?: string): StructureDefinition<GridModel> {
  const cellFrom = (input: Record<string, unknown>, at: string): Cell => ({
    row: wholeNumber(input, 'row', at),
    col: wholeNumber(input, 'col', at),
  });
  return {
    /** { rows: string[] }, e.g. ['S.#', '..G']: . open, # blocked, S a start, G the goal. */
    create: (input, at) => {
      const rows = optionalTextList(record(input, at), 'rows', at);
      return atSegment(at, () => createGrid(problem, rows));
    },
    toScene: (model) => gridToScene(model),
    describe: describeGrid,
    operations: {
      ...(run === undefined
        ? {
            links: (model) => traceGrid(model, { type: 'links' }),
            /** { row, col } */
            neighbours: (model, input, at) => {
              const cell = cellFrom(record(input, at), at);
              return atSegment(at, () => traceGrid(model, { type: 'neighbours', cell }));
            },
          }
        : { [run]: (model) => traceGrid(model) }),
      /** { row, col, brush } */
      paint: (model, input, at) => {
        const fields = record(input, at);
        const cell = cellFrom(fields, at);
        const brush = GRID_BRUSHES.find((name) => name === fields.brush);
        if (!brush) throw new CompileError(`"brush" is one of ${GRID_BRUSHES.join(', ')}`, at);
        return atSegment(at, () => traceGrid(model, { type: 'paint', cell, brush }));
      },
    },
  };
}

/**
 * A tree of choices, one structure per problem. Its items are the sandbox's typed letters (`word`)
 * or numbers (`values`, with a `target`); `run` takes them too, and runs on those.
 */
function choiceStructure(problem: ChoiceProblem, run: string): StructureDefinition<ChoiceModel> {
  const create = (input: unknown, at: string) => {
    const fields = record(input, at);
    const items =
      problem === 'sum'
        ? optionalTextList(fields, 'values', at)
        : [...(fields.word === undefined || fields.word === '' ? '' : text(fields, 'word', at))];
    const target = optionalWholeNumber(fields, 'target', at);
    return atSegment(at, () => createChoices(problem, items, target, fields.shown === true));
  };
  return {
    /** { word?: string } or { values?: string[], target: number }; shown?: true for the whole tree */
    create,
    toScene: (model) => choicesToScene(model),
    describe: describeChoices,
    operations: {
      [run]: (model, input, at) =>
        traceChoices(Object.keys(record(input, at)).length === 0 ? model : create(input, at)),
      // Subsets can also show every choose and undo on its own.
      ...(problem === 'subsets'
        ? { walk: (model: ChoiceModel) => traceChoices(model, 'walk') }
        : {}),
    },
  };
}

/** N-Queens: a board. `n` (the sandbox's slider) places the queens on a board of another size. */
const nQueens: StructureDefinition<QueensModel> = {
  /** { n: number } */
  create: (input, at) => {
    const n = wholeNumber(record(input, at), 'n', at);
    return atSegment(at, () => createQueens(n));
  },
  toScene: (model) => queensToScene(model),
  describe: describeQueens,
  operations: {
    place: (model) => traceQueens(model),
    /** { n: number } */
    n: (_model, input, at) => {
      const n = wholeNumber(record(input, at), 'n', at);
      return traceQueens(atSegment(at, () => createQueens(n)));
    },
  },
};

/**
 * Top K elements: numbers and k, with an empty min-heap. Each operation also takes the sandbox's
 * typed numbers (`values`) and `k`, and runs on those; `k` runs the last problem again with a new
 * k (the sandbox's slider).
 */
const topK: StructureDefinition<TopKModel> = (() => {
  const kOf = (fields: Record<string, unknown>, at: string) => {
    const k = optionalWholeNumber(fields, 'k', at);
    if (k !== undefined && k < 1) throw new CompileError('"k" must be at least 1', at);
    return k;
  };
  const create = (input: unknown, at: string, mode?: TopKMode) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    return atSegment(at, () => createTopK(values, kOf(fields, at), mode));
  };
  /** The model's numbers and k, or the ones given, for `mode`. */
  const run = (mode?: TopKMode) => (model: TopKModel, input: unknown, at: string) => {
    const fields = input === undefined ? {} : record(input, at);
    const values =
      fields.values === undefined ? model.input : optionalTextList(fields, 'values', at);
    const k = kOf(fields, at) ?? model.k;
    const next = mode ?? model.mode;
    return traceTopK(
      atSegment(at, () => createTopK(values, k, next)),
      next,
    );
  };
  return {
    /** { values?: string[], k?: number } */
    create: (input, at) => create(input, at),
    toScene: (model) => topKToScene(model),
    describe: describeTopK,
    operations: {
      /** { values?, k? } */
      kLargest: run('largest'),
      kthLargest: run('kth'),
      kFrequent: run('frequent'),
      /** { k, values? }: the last problem again. */
      k: run(),
    },
  };
})();

/** Merge k sorted lists: each list a row, merged through a min-heap of their next items. */
const mergeKLists: StructureDefinition<MergeListsModel> = {
  /** { lists: string[][] }, each sorted, smallest first */
  create: (input, at) => {
    const lists = record(input, at).lists ?? [];
    if (
      !Array.isArray(lists) ||
      !lists.every((list) => Array.isArray(list) && list.every((item) => typeof item === 'string'))
    ) {
      throw new CompileError('"lists" must be a list of lists of strings', at);
    }
    return atSegment(at, () => createMergeLists(lists as string[][]));
  },
  toScene: (model) => mergeListsToScene(model),
  describe: describeTopK,
  operations: {
    merge: (model) => traceMergeLists(model),
  },
};

/**
 * In-place list reversal: a singly linked list. Each operation also takes the sandbox's typed
 * numbers (`values`), and runs on that list instead.
 */
const listReversal: StructureDefinition<ListModel> = (() => {
  const create = (input: unknown, at: string) =>
    atSegment(at, () => createReversalList(optionalTextList(record(input, at), 'values', at)));
  const listFor = (model: ListModel, fields: Record<string, unknown>, at: string) =>
    fields.values === undefined ? model : create(fields, at);
  return {
    /** { values?: string[] } */
    create,
    toScene: (model) => listToScene(model),
    describe: describeList,
    operations: {
      /** { left: number, right: number, values? } */
      reverseBetween: (model, input, at) => {
        const fields = record(input, at);
        return traceReversal(listFor(model, fields, at), {
          type: 'reverseBetween',
          left: wholeNumber(fields, 'left', at),
          right: wholeNumber(fields, 'right', at),
        });
      },
      /** { k: number, values? } */
      reverseGroups: (model, input, at) => {
        const fields = record(input, at);
        return traceReversal(listFor(model, fields, at), {
          type: 'reverseGroups',
          k: wholeNumber(fields, 'k', at),
        });
      },
      /** { values? } */
      palindrome: (model, input, at) =>
        traceReversal(listFor(model, input === undefined ? {} : record(input, at), at), {
          type: 'palindrome',
        }),
    },
  };
})();

/**
 * Fast and slow pointers: a singly linked list whose last node may point back at an earlier one
 * (`loop`, an index). Each operation also takes the sandbox's typed list and loop; a loop past
 * the end becomes one step that says so, since the sandbox shows problems on the canvas.
 */
const fastSlowPointers: StructureDefinition<ListModel> = (() => {
  const loopOf = (fields: Record<string, unknown>, at: string) => {
    const loop = fields.loop;
    if (loop === undefined || loop === null) return undefined;
    if (typeof loop !== 'number' || !Number.isInteger(loop) || loop < 0) {
      throw new CompileError('"loop" must be an index from 0', at);
    }
    return loop;
  };
  const create = (input: unknown, at: string) => {
    const fields = record(input, at);
    return atSegment(at, () =>
      createLoopList(optionalTextList(fields, 'values', at), loopOf(fields, at)),
    );
  };
  const run = (type: 'middle' | 'hasCycle' | 'cycleStart') =>
    ((model, input, at) => {
      const fields = record(input, at);
      if (fields.values === undefined) return traceFastSlow(model, { type });
      const values = optionalTextList(fields, 'values', at);
      const loop = loopOf(fields, at);
      if (loop !== undefined && loop >= values.length) {
        return traceFastSlow(createLoopList(values), { type: 'badLoop', loop });
      }
      return traceFastSlow(create(input, at), { type });
    }) satisfies StructureDefinition<ListModel>['operations'][string];
  return {
    /** { values?: string[], loop?: number } */
    create,
    toScene: (model) => listToScene(model),
    describe: describeList,
    operations: {
      /** With { values, loop? }, on that list instead. */
      middle: run('middle'),
      hasCycle: run('hasCycle'),
      cycleStart: run('cycleStart'),
    },
  };
})();

/**
 * Monotonic stack: numbers (or temperatures, or bar heights). Each operation also takes the
 * sandbox's typed numbers in place of the model's.
 */
const monotonicStack: StructureDefinition<ArrayModel> = (() => {
  const create = (input: unknown, at: string) => {
    const values = optionalTextList(record(input, at), 'values', at);
    if (!values.every((value) => Number.isInteger(Number(value)))) {
      throw new CompileError('"values" must be whole numbers', at);
    }
    return atSegment(at, () => createStackArray(values));
  };
  const using = (model: ArrayModel, input: unknown, at: string) =>
    record(input, at).values === undefined ? model : create(input, at);
  return {
    /** { values?: string[] } */
    create,
    toScene: (model) => monoToScene(model),
    describe: describePattern,
    operations: {
      nextGreater: (model, input, at) =>
        traceMono(using(model, input, at), { type: 'nextGreater' }),
      warmer: (model, input, at) => traceMono(using(model, input, at), { type: 'warmer' }),
      largestRectangle: (model, input, at) =>
        traceMono(using(model, input, at), { type: 'largestRectangle' }),
    },
  };
})();

/**
 * Prefix sums: numbers (negatives allowed) and their running totals. Each operation also takes
 * the sandbox's typed numbers in place of the model's.
 */
const prefixSums: StructureDefinition<ArrayModel> = (() => {
  const { maxItems } = config.patterns.prefixSums;
  const create = (input: unknown, at: string) => {
    const values = optionalTextList(record(input, at), 'values', at);
    if (!values.every((value) => Number.isInteger(Number(value)))) {
      throw new CompileError('"values" must be whole numbers', at);
    }
    if (values.length > maxItems) {
      throw new CompileError(`"values" can hold at most ${maxItems} numbers`, at);
    }
    return createPrefixArray(values);
  };
  const using = (model: ArrayModel, input: unknown, at: string) =>
    record(input, at).values === undefined ? model : create(input, at);
  const whole = (fields: Record<string, unknown>, key: string, at: string) => {
    const value = Number(fields[key]);
    if (!Number.isInteger(value)) throw new CompileError(`"${key}" must be a whole number`, at);
    return value;
  };
  return {
    /** { values?: string[] } */
    create,
    toScene: (model) => prefixToScene(model),
    describe: describePattern,
    operations: {
      /** With { values }, on those numbers instead. */
      build: (model, input, at) => tracePrefix(using(model, input, at), { type: 'build' }),
      /** { left, right }: the range of indices; with { values }, on those numbers instead. */
      rangeSum: (model, input, at) => {
        const fields = record(input, at);
        return tracePrefix(using(model, input, at), {
          type: 'rangeSum',
          l: whole(fields, 'left', at),
          r: whole(fields, 'right', at),
        });
      },
      /** { value }: k; with { values }, on those numbers instead. */
      countK: (model, input, at) =>
        tracePrefix(using(model, input, at), {
          type: 'countK',
          k: whole(record(input, at), 'value', at),
        }),
    },
  };
})();

/**
 * Recursion: a call stack (and, for Fibonacci, a call tree) for one recursive function at a
 * time. Each function runs on the model's n (the sandbox's presets), or `{ n }` when given.
 */
const recursionStructure: StructureDefinition<RecursionModel> = (() => {
  const run = (type: RecursiveFunction) => (model: RecursionModel, input: unknown, at: string) => {
    const n = optionalWholeNumber(record(input, at), 'n', at);
    return traceRecursion(model, n === undefined ? { type } : { type, n });
  };
  return {
    /** { n?: number } */
    create: (input, at) => {
      const n = optionalWholeNumber(record(input, at), 'n', at);
      if (n !== undefined && n < 0) throw new CompileError('"n" must be 0 or more', at);
      return createRecursion(n);
    },
    toScene: (model) => recursionToScene(model),
    describe: describeRecursion,
    operations: {
      factorial: run('fact'),
      fib: run('fib'),
      fibMemo: run('fibMemo'),
      noBaseCase: run('broken'),
    },
  };
})();

/** How many rounds a lesson says are done already: 0 to n − 1 for n items. */
function roundsDone(input: Record<string, unknown>, model: ArrayModel, at: string): number {
  const from = optionalWholeNumber(input, 'from', at) ?? 0;
  if (from < 0 || from > Math.max(model.size - 1, 0)) {
    throw new CompileError(`"from" must be 0–${Math.max(model.size - 1, 0)} rounds`, at);
  }
  return from;
}

function addressesFrom(input: unknown, at: string): ArrayAddresses {
  const fields = record(input, `${at}.addresses`);
  return {
    base: wholeNumber(fields, 'base', `${at}.addresses`),
    stride: wholeNumber(fields, 'stride', `${at}.addresses`),
  };
}

/** Linked lists, singly (the default) or doubly, with or without a tail pointer. */
const LIST_KINDS: readonly ListKind[] = ['singly', 'doubly'];
const linkedList: StructureDefinition<ListModel> = {
  /** { values?: string[] (head first), kind?: 'singly' | 'doubly', tail?: boolean } */
  create: (input, at) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    const { kind, tail } = fields;
    if (kind !== undefined && !LIST_KINDS.includes(kind as ListKind)) {
      throw new CompileError(`"kind" must be one of ${LIST_KINDS.join(', ')}`, at);
    }
    if (tail !== undefined && typeof tail !== 'boolean') {
      throw new CompileError('"tail" must be true or false', at);
    }
    return atSegment(at, () =>
      createList(values, {
        ...(kind === undefined ? {} : { kind: kind as ListKind }),
        ...(tail === undefined ? {} : { hasTail: tail }),
      }),
    );
  },
  toScene: (model) => listToScene(model),
  describe: describeList,
  operations: {
    insertHead: (model, input, at) =>
      traceList(model, { type: 'insertHead', value: text(record(input, at), 'value', at) }),
    insertTail: (model, input, at) =>
      traceList(model, { type: 'insertTail', value: text(record(input, at), 'value', at) }),
    insertAfter: (model, input, at) => {
      const fields = record(input, at);
      return traceList(model, {
        type: 'insertAfter',
        target: text(fields, 'target', at),
        value: text(fields, 'value', at),
      });
    },
    insertBefore: (model, input, at) => {
      const fields = record(input, at);
      return traceList(model, {
        type: 'insertBefore',
        target: text(fields, 'target', at),
        value: text(fields, 'value', at),
      });
    },
    delete: (model, input, at) =>
      traceList(model, { type: 'delete', value: text(record(input, at), 'value', at) }),
    search: (model, input, at) =>
      traceList(model, { type: 'search', value: text(record(input, at), 'value', at) }),
    traverse: (model) => traceList(model, { type: 'traverse' }),
    traverseBackward: (model) => traceList(model, { type: 'traverseBackward' }),
    reverse: (model) => traceList(model, { type: 'reverse' }),
  },
};

/** Hash tables: chaining or linear probing, with a choice of hash function. */
const HASH_STRATEGIES: readonly HashStrategy[] = ['chaining', 'probing'];
const HASH_FUNCTIONS: readonly HashFunctionId[] = ['sum', 'polynomial', 'length'];
const hashTable: StructureDefinition<HashModel> = {
  /**
   * { entries?: { [key]: value } (put in order), size?: number, strategy?, hash?, loadLimit?,
   *   removed?: string[] (keys removed after, leaving tombstones when probing) }
   */
  create: (input, at) => {
    const fields = record(input, at);
    const entries = textRecord(fields, 'entries', at);
    const size = optionalWholeNumber(fields, 'size', at);
    const removed = optionalTextList(fields, 'removed', at);
    const { strategy, hash, loadLimit } = fields;
    if (strategy !== undefined && !HASH_STRATEGIES.includes(strategy as HashStrategy)) {
      throw new CompileError(`"strategy" must be one of ${HASH_STRATEGIES.join(', ')}`, at);
    }
    if (hash !== undefined && !HASH_FUNCTIONS.includes(hash as HashFunctionId)) {
      throw new CompileError(`"hash" must be one of ${HASH_FUNCTIONS.join(', ')}`, at);
    }
    if (loadLimit !== undefined && typeof loadLimit !== 'number') {
      throw new CompileError('"loadLimit" must be a number', at);
    }
    return atSegment(at, () =>
      createTable(entries, {
        removed,
        ...(size === undefined ? {} : { size }),
        ...(strategy === undefined ? {} : { strategy: strategy as HashStrategy }),
        ...(hash === undefined ? {} : { hashFunction: hash as HashFunctionId }),
        ...(loadLimit === undefined ? {} : { loadLimit }),
      }),
    );
  },
  toScene: (model) => hashToScene(model),
  describe: describeHashTable,
  operations: {
    put: (model, input, at) => {
      const fields = record(input, at);
      return traceHashTable(model, {
        type: 'put',
        key: hashKey(fields, at),
        value: text(fields, 'value', at),
      });
    },
    get: (model, input, at) =>
      traceHashTable(model, { type: 'get', key: hashKey(record(input, at), at) }),
    remove: (model, input, at) =>
      traceHashTable(model, { type: 'remove', key: hashKey(record(input, at), at) }),
    hash: (model, input, at) =>
      traceHashTable(model, { type: 'hash', key: hashKey(record(input, at), at) }),
  },
};

/** A key that can go in a table: letters only, short enough to draw. */
function hashKey(input: Record<string, unknown>, at: string): string {
  const key = text(input, 'key', at);
  const problem = keyProblem(key);
  if (problem) throw new CompileError(problem, at);
  return key;
}

function textRecord(
  input: Record<string, unknown>,
  key: string,
  at: string,
): Record<string, string> {
  const value = input[key];
  if (value === undefined) return {};
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    !Object.values(value).every((item) => typeof item === 'string')
  ) {
    throw new CompileError(`"${key}" must map keys to strings`, at);
  }
  return value as Record<string, string>;
}

/** The Big O growth chart: curves, the n marker, and sample functions to run. */
const growth: StructureDefinition<GrowthModel> = {
  /** { n?: number, curves?: CurveId[] } */
  create: (input, at) => {
    const fields = record(input, at);
    const n = optionalWholeNumber(fields, 'n', at);
    const curves = optionalTextList(fields, 'curves', at);
    const unknown = curves.find((curve) => !CURVE_IDS.includes(curve as CurveId));
    if (unknown) throw new CompileError(`Unknown curve "${unknown}"`, at);
    return atSegment(at, () =>
      createGrowth({ curves: curves as CurveId[], ...(n === undefined ? {} : { n }) }),
    );
  },
  toScene: (model) => growthToScene(model),
  describe: describeGrowth,
  operations: {
    setN: (model, input, at) =>
      traceGrowth(model, { type: 'setN', n: wholeNumber(record(input, at), 'n', at) }),
    show: (model, input, at) => {
      const curve = text(record(input, at), 'curve', at);
      if (!CURVE_IDS.includes(curve as CurveId)) {
        throw new CompileError(`Unknown curve "${curve}"`, at);
      }
      return traceGrowth(model, { type: 'show', curve: curve as CurveId });
    },
    // One operation per sample, so the sandbox can give each its own button.
    ...Object.fromEntries(
      (Object.keys(SAMPLES) as SampleId[]).map((sample) => [
        sample,
        (model: GrowthModel) => traceGrowth(model, { type: 'run', sample }),
      ]),
    ),
  },
};

/** Traversals, which work on any binary tree. */
const traversals: StructureDefinition<TreeModel>['operations'] = {
  parts: (model) => traceTree(model, { type: 'parts' }),
  preorder: (model) => traceTree(model, { type: 'preorder' }),
  inorder: (model) => traceTree(model, { type: 'inorder' }),
  postorder: (model) => traceTree(model, { type: 'postorder' }),
  levelOrder: (model) => traceTree(model, { type: 'levelOrder' }),
  inorderIterative: (model) => traceTree(model, { type: 'inorderIterative' }),
};

/** A plain binary tree, written in level order with null for a missing child. */
const binaryTree: StructureDefinition<TreeModel> = {
  /** { values?: (string | null)[] } in level order, e.g. ["8", "3", "10", null, "6"] */
  create: (input, at) => {
    const value = record(input, at).values;
    if (value === undefined) return createBinaryTree();
    if (
      !Array.isArray(value) ||
      !value.every((item) => item === null || typeof item === 'string')
    ) {
      throw new CompileError('"values" must be a list of strings and nulls', at);
    }
    return atSegment(at, () => createBinaryTree(value as (string | null)[]));
  },
  toScene: (model) => treeToScene(model),
  describe: describeTree,
  operations: {
    ...traversals,
    add: (model, input, at) =>
      traceTree(model, { type: 'add', value: text(record(input, at), 'value', at) }),
  },
};

/** Tree DFS patterns: the same plain tree, with one recursive walk per problem. */
const treeDfs: StructureDefinition<TreeModel> = {
  ...binaryTree,
  toScene: (model) => treeDfsToScene(model),
  operations: {
    /** { target: number }, on a tree of numbers */
    pathSum: (model, input, at) => {
      const target = wholeNumber(record(input, at), 'target', at);
      if (!model.nodes.every((node) => Number.isFinite(Number(node.value)))) {
        throw new CompileError('Path sum needs a tree of numbers', at);
      }
      return traceTreeDfs(model, { type: 'pathSum', target });
    },
    height: (model) => traceTreeDfs(model, { type: 'height' }),
    diameter: (model) => traceTreeDfs(model, { type: 'diameter' }),
    /** { p: string, q: string }: the values of the two nodes */
    lca: (model, input, at) => {
      const fields = record(input, at);
      return traceTreeDfs(model, {
        type: 'lca',
        p: text(fields, 'p', at),
        q: text(fields, 'q', at),
      });
    },
    /** { value: string }: fills the first free spot, level by level */
    add: binaryTree.operations.add!,
  },
};

/** A binary search tree of numbers, built by inserting `values` in order. */
const bst: StructureDefinition<TreeModel> = {
  /** { values?: string[] } inserted in order */
  create: (input, at) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createBst(values));
  },
  toScene: (model) => treeToScene(model),
  describe: describeTree,
  operations: {
    ...traversals,
    insert: (model, input, at) =>
      traceTree(model, { type: 'insert', value: text(record(input, at), 'value', at) }),
    search: (model, input, at) =>
      traceTree(model, { type: 'search', value: text(record(input, at), 'value', at) }),
    delete: (model, input, at) =>
      traceTree(model, { type: 'delete', value: text(record(input, at), 'value', at) }),
    min: (model) => traceTree(model, { type: 'min' }),
    max: (model) => traceTree(model, { type: 'max' }),
  },
};

/** A binary heap of numbers: an array read as a complete tree, min (the default) or max. */
const HEAP_KINDS: readonly HeapKind[] = ['min', 'max'];
const heap: StructureDefinition<HeapModel> = (() => {
  const kindOf = (fields: Record<string, unknown>, at: string): HeapKind | undefined => {
    const { kind } = fields;
    if (kind === undefined) return undefined;
    if (!HEAP_KINDS.includes(kind as HeapKind)) {
      throw new CompileError(`"kind" must be one of ${HEAP_KINDS.join(', ')}`, at);
    }
    return kind as HeapKind;
  };
  /** Builds from the current items, or from `{ values }` (the sandbox's typed numbers). */
  const buildAs = (kind?: HeapKind) => (model: HeapModel, input: unknown, at: string) => {
    const fields = record(input, at);
    const values = fields.values === undefined ? undefined : optionalTextList(fields, 'values', at);
    if (values !== undefined) atSegment(at, () => createHeap(values));
    return traceHeap(model, {
      type: 'build',
      ...(values === undefined ? {} : { values }),
      ...(kind === undefined ? {} : { kind }),
    });
  };
  return {
    /** { values?: string[] (array order), kind?: 'min' | 'max', heapify?: boolean } */
    create: (input, at) => {
      const fields = record(input, at);
      const values = optionalTextList(fields, 'values', at);
      const kind = kindOf(fields, at);
      const { heapify } = fields;
      if (heapify !== undefined && typeof heapify !== 'boolean') {
        throw new CompileError('"heapify" must be true or false', at);
      }
      return atSegment(at, () =>
        createHeap(values, {
          ...(kind === undefined ? {} : { kind }),
          ...(heapify === undefined ? {} : { heapify }),
        }),
      );
    },
    toScene: (model) => heapToScene(model),
    describe: describeHeap,
    operations: {
      order: (model) => traceHeap(model, { type: 'order' }),
      family: (model, input, at) =>
        traceHeap(model, { type: 'family', index: wholeNumber(record(input, at), 'index', at) }),
      insert: (model, input, at) =>
        traceHeap(model, { type: 'insert', value: text(record(input, at), 'value', at) }),
      extract: (model) => traceHeap(model, { type: 'extract' }),
      peek: (model) => traceHeap(model, { type: 'peek' }),
      build: buildAs(),
      buildMin: buildAs('min'),
      buildMax: buildAs('max'),
    },
  };
})();

/**
 * Heap sort: an array of numbers drawn as the heap's tree and array, sorted in place. `build`
 * makes the max-heap, `round` takes one item off it, `sort` does the rest (building first if no
 * round has run).
 */
const heapSort: StructureDefinition<HeapModel> = {
  /** { values?: string[] } */
  create: (input, at) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createHeapSort(values));
  },
  toScene: (model) => heapToScene(model),
  describe: describeHeap,
  operations: {
    /** Sorts the current array, or `{ values }` when given (the sandbox's typed numbers). */
    sort: (model, input, at) => {
      const fields = record(input, at);
      if (fields.values === undefined) return traceHeapSort(model, { type: 'sort' });
      const values = optionalTextList(fields, 'values', at);
      atSegment(at, () => createHeapSort(values));
      return traceHeapSort(model, { type: 'sort', values });
    },
    build: (model) => traceHeapSort(model, { type: 'build' }),
    round: (model) => traceHeapSort(model, { type: 'round' }),
  },
};

/** An AVL tree: a binary search tree that rebalances by rotations after every change. */
const avlTree: StructureDefinition<TreeModel> = {
  /** { values?: string[] } inserted in order, rebalancing as they go */
  create: (input, at) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createAvl(values));
  },
  toScene: (model) => treeToScene(model),
  describe: describeTree,
  operations: {
    ...bst.operations,
    balances: (model) => traceTree(model, { type: 'balances' }),
  },
};

/** A circular linked list: singly linked, the tail's next back at the head. */
const circularList: StructureDefinition<ListModel> = {
  /** { values?: string[] (head first) } */
  create: (input, at) => {
    const values = optionalTextList(record(input, at), 'values', at);
    return atSegment(at, () => createList(values, { circular: true }));
  },
  toScene: (model) => listToScene(model),
  describe: describeList,
  operations: {
    insertHead: (model, input, at) =>
      traceCircular(model, { type: 'insertHead', value: text(record(input, at), 'value', at) }),
    insertTail: (model, input, at) =>
      traceCircular(model, { type: 'insertTail', value: text(record(input, at), 'value', at) }),
    delete: (model, input, at) =>
      traceCircular(model, { type: 'delete', value: text(record(input, at), 'value', at) }),
    search: (model, input, at) =>
      traceCircular(model, { type: 'search', value: text(record(input, at), 'value', at) }),
    traverse: (model) => traceCircular(model, { type: 'traverse' }),
    rotate: (model) => traceCircular(model, { type: 'rotate' }),
  },
};

/** A deque: the queue's circular buffer, open at both ends. */
const deque: StructureDefinition<QueueModel> = {
  /** { values?: string[] (front first), capacity?: number, head?: number } */
  create: (input, at) => {
    const fields = record(input, at);
    const values = optionalTextList(fields, 'values', at);
    const capacity = optionalWholeNumber(fields, 'capacity', at);
    const head = optionalWholeNumber(fields, 'head', at);
    return atSegment(at, () =>
      createQueue(values, capacity, { deque: true, ...(head === undefined ? {} : { head }) }),
    );
  },
  toScene: (model) => queueToScene(model),
  describe: describeQueue,
  operations: {
    pushFront: (model, input, at) =>
      traceDeque(model, { type: 'pushFront', value: text(record(input, at), 'value', at) }),
    pushBack: (model, input, at) =>
      traceDeque(model, { type: 'pushBack', value: text(record(input, at), 'value', at) }),
    popFront: (model) => traceDeque(model, { type: 'popFront' }),
    popBack: (model) => traceDeque(model, { type: 'popBack' }),
    peekFront: (model) => traceDeque(model, { type: 'peekFront' }),
    peekBack: (model) => traceDeque(model, { type: 'peekBack' }),
  },
};

/**
 * A graph to edit (F-604), take apart (G1), search (G2, G3), sort (G4), route (G5) or span with
 * a minimum spanning tree (G6).
 */
const graph: StructureDefinition<GraphModel> = (() => {
  const unit = (fields: Record<string, unknown>, key: string, at: string): number => {
    const value = fields[key];
    if (typeof value !== 'number' || value < 0 || value > 1) {
      throw new CompileError(`"${key}" must be a number from 0 to 1`, at);
    }
    return value;
  };
  const flag = (fields: Record<string, unknown>, key: string, at: string): boolean => {
    const value = fields[key];
    if (typeof value !== 'boolean') throw new CompileError(`"${key}" must be true or false`, at);
    return value;
  };
  const ends = (input: unknown, at: string) => {
    const fields = record(input, at);
    return { from: text(fields, 'from', at), to: text(fields, 'to', at) };
  };
  /** Where a search (or a neighbour list) starts: { from: "A" }. */
  const start = (input: unknown, at: string) => text(record(input, at), 'from', at);
  return {
    /** { nodes?: { A: [x, y] } (0 to 1), edges?: ["A-B", "A-C:4"], directed?, weighted? } */
    create: (input, at) => {
      const fields = record(input, at);
      for (const key of ['directed', 'weighted']) {
        if (fields[key] !== undefined) flag(fields, key, at);
      }
      const { nodes } = fields;
      const isPlace = (place: unknown) =>
        Array.isArray(place) && place.length === 2 && place.every((n) => typeof n === 'number');
      if (
        nodes !== undefined &&
        (typeof nodes !== 'object' ||
          nodes === null ||
          Array.isArray(nodes) ||
          !Object.values(nodes).every(isPlace))
      ) {
        throw new CompileError('"nodes" must map labels to [x, y] places', at);
      }
      optionalTextList(fields, 'edges', at);
      return atSegment(at, () => createGraph(fields as GraphSpec));
    },
    toScene: (model) => graphToScene(model),
    describe: describeGraph,
    operations: {
      addNode: (model, input, at) => {
        const fields = record(input, at);
        return traceGraph(model, {
          type: 'addNode',
          x: unit(fields, 'x', at),
          y: unit(fields, 'y', at),
        });
      },
      addEdge: (model, input, at) => traceGraph(model, { type: 'addEdge', ...ends(input, at) }),
      removeNode: (model, input, at) =>
        traceGraph(model, { type: 'removeNode', node: text(record(input, at), 'node', at) }),
      removeEdge: (model, input, at) =>
        traceGraph(model, { type: 'removeEdge', ...ends(input, at) }),
      moveNode: (model, input, at) => {
        const fields = record(input, at);
        return traceGraph(model, {
          type: 'moveNode',
          node: text(fields, 'node', at),
          x: unit(fields, 'x', at),
          y: unit(fields, 'y', at),
        });
      },
      setWeight: (model, input, at) =>
        traceGraph(model, {
          type: 'setWeight',
          ...ends(input, at),
          weight: wholeNumber(record(input, at), 'weight', at),
        }),
      setDirected: (model, input, at) =>
        traceGraph(model, {
          type: 'setDirected',
          directed: flag(record(input, at), 'directed', at),
        }),
      setWeighted: (model, input, at) =>
        traceGraph(model, {
          type: 'setWeighted',
          weighted: flag(record(input, at), 'weighted', at),
        }),
      // Graph basics (G1)
      parts: (model) => traceGraph(model, { type: 'parts' }),
      neighbours: (model, input, at) =>
        traceGraph(model, { type: 'neighbours', from: start(input, at) }),
      degrees: (model) => traceGraph(model, { type: 'degrees' }),
      adjacencyList: (model) => traceGraph(model, { type: 'adjacencyList' }),
      adjacencyMatrix: (model) => traceGraph(model, { type: 'adjacencyMatrix' }),
      walk: (model, input, at) => {
        const through = optionalTextList(record(input, at), 'through', at);
        return traceGraph(model, { type: 'walk', through });
      },
      // Searches (G2, G3)
      bfs: (model, input, at) => traceGraph(model, { type: 'bfs', from: start(input, at) }),
      path: (model, input, at) => traceGraph(model, { type: 'path', ...ends(input, at) }),
      levels: (model, input, at) => traceGraph(model, { type: 'levels', from: start(input, at) }),
      bfsTree: (model, input, at) => traceGraph(model, { type: 'bfsTree', from: start(input, at) }),
      dfs: (model, input, at) => traceGraph(model, { type: 'dfs', from: start(input, at) }),
      dfsIterative: (model, input, at) =>
        traceGraph(model, { type: 'dfsIterative', from: start(input, at) }),
      cycle: (model) => traceGraph(model, { type: 'cycle' }),
      components: (model) => traceGraph(model, { type: 'components' }),
      // Topological sort and Dijkstra (G4, G5)
      inDegrees: (model) => traceGraph(model, { type: 'inDegrees' }),
      topoSort: (model) => traceGraph(model, { type: 'topoSort' }),
      distanceTable: (model, input, at) =>
        traceGraph(model, { type: 'distanceTable', from: start(input, at) }),
      dijkstra: (model, input, at) =>
        traceGraph(model, { type: 'dijkstra', from: start(input, at) }),
      cheapestPath: (model, input, at) =>
        traceGraph(model, { type: 'cheapestPath', ...ends(input, at) }),
      readPath: (model, input, at) => traceGraph(model, { type: 'readPath', ...ends(input, at) }),
      // Minimum spanning trees (G6)
      prim: (model, input, at) => traceGraph(model, { type: 'prim', from: start(input, at) }),
      kruskal: (model) => traceGraph(model, { type: 'kruskal' }),
      // Union-find (docs/patterns.md PT-16)
      countGroups: (model) => traceGraph(model, { type: 'countGroups' }),
      extraEdge: (model) => traceGraph(model, { type: 'extraEdge' }),
    },
  };
})();

/** Union-find: items in groups, drawn as trees with their parent array under them. */
const unionFind: StructureDefinition<ForestModel> = (() => {
  const item = (input: unknown, at: string) => text(record(input, at), 'a', at);
  const pair = (input: unknown, at: string) => ({
    a: item(input, at),
    b: text(record(input, at), 'b', at),
  });
  return {
    /** { items: "ABCDEF", links?: ["B-A"] (B points at A), ranks?: true, rankRoom?: true, levels?: number } */
    create: (input, at) => {
      const fields = record(input, at);
      const levels = optionalWholeNumber(fields, 'levels', at);
      return atSegment(at, () =>
        createForest({
          items: text(fields, 'items', at),
          links: optionalTextList(fields, 'links', at),
          ranks: fields.ranks === true,
          rankRoom: fields.rankRoom === true,
          ...(levels === undefined ? {} : { levels }),
        }),
      );
    },
    toScene: (model) => forestToScene(model),
    describe: describeForest,
    operations: {
      find: (model, input, at) => traceForest(model, { type: 'find', a: item(input, at) }),
      findCompress: (model, input, at) =>
        traceForest(model, { type: 'findCompress', a: item(input, at) }),
      union: (model, input, at) => traceForest(model, { type: 'union', ...pair(input, at) }),
      unionByRank: (model, input, at) =>
        traceForest(model, { type: 'unionByRank', ...pair(input, at) }),
    },
  };
})();

/** Every structure a lesson can use, by the name recipes refer to. */
export const STRUCTURES: Readonly<Record<string, StructureDefinition<unknown>>> = {
  stack: stack as StructureDefinition<unknown>,
  brackets: brackets as StructureDefinition<unknown>,
  queue: queue as StructureDefinition<unknown>,
  array: array as StructureDefinition<unknown>,
  'sorted-array': sortedArray as StructureDefinition<unknown>,
  'merge-sort': mergeSortStructure as StructureDefinition<unknown>,
  'two-pointers': twoPointers as StructureDefinition<unknown>,
  'dp-stairs': dpStairs as StructureDefinition<unknown>,
  'dp-knapsack': dpKnapsack as StructureDefinition<unknown>,
  'dp-lcs': dpLcs as StructureDefinition<unknown>,
  recursion: recursionStructure as StructureDefinition<unknown>,
  'sliding-window': slidingWindow as StructureDefinition<unknown>,
  'hash-map-lookups': hashMapLookups as StructureDefinition<unknown>,
  'prefix-sums': prefixSums as StructureDefinition<unknown>,
  'monotonic-stack': monotonicStack as StructureDefinition<unknown>,
  'fast-slow-pointers': fastSlowPointers as StructureDefinition<unknown>,
  'list-reversal': listReversal as StructureDefinition<unknown>,
  'rotated-search': rotatedSearch as StructureDefinition<unknown>,
  'find-peak': findPeak as StructureDefinition<unknown>,
  'ship-capacity': shipCapacity as StructureDefinition<unknown>,
  'merge-intervals': intervalStructure('merge', 'merge') as StructureDefinition<unknown>,
  'insert-interval': intervalStructure('insert', 'insert') as StructureDefinition<unknown>,
  'meeting-rooms': intervalStructure('rooms', 'rooms') as StructureDefinition<unknown>,
  'most-intervals': intervalStructure('keep', 'keep') as StructureDefinition<unknown>,
  grid: gridStructure('plain') as StructureDefinition<unknown>,
  'flood-fill': gridStructure('fill', 'fill') as StructureDefinition<unknown>,
  'count-islands': gridStructure('islands', 'count') as StructureDefinition<unknown>,
  'maze-path': gridStructure('maze', 'path') as StructureDefinition<unknown>,
  'grid-spread': gridStructure('spread', 'spread') as StructureDefinition<unknown>,
  subsets: choiceStructure('subsets', 'find') as StructureDefinition<unknown>,
  permutations: choiceStructure('permutations', 'find') as StructureDefinition<unknown>,
  'combination-sum': choiceStructure('sum', 'find') as StructureDefinition<unknown>,
  'n-queens': nQueens as StructureDefinition<unknown>,
  'top-k': topK as StructureDefinition<unknown>,
  'merge-k-lists': mergeKLists as StructureDefinition<unknown>,
  ...Object.fromEntries(
    SORT_ALGORITHMS.map((algorithm) => [
      algorithm,
      sortStructure(algorithm) as StructureDefinition<unknown>,
    ]),
  ),
  'linked-list': linkedList as StructureDefinition<unknown>,
  'hash-table': hashTable as StructureDefinition<unknown>,
  'big-o': growth as StructureDefinition<unknown>,
  'binary-tree': binaryTree as StructureDefinition<unknown>,
  'tree-dfs': treeDfs as StructureDefinition<unknown>,
  bst: bst as StructureDefinition<unknown>,
  heap: heap as StructureDefinition<unknown>,
  'heap-sort': heapSort as StructureDefinition<unknown>,
  avl: avlTree as StructureDefinition<unknown>,
  'circular-list': circularList as StructureDefinition<unknown>,
  deque: deque as StructureDefinition<unknown>,
  graph: graph as StructureDefinition<unknown>,
  'union-find': unionFind as StructureDefinition<unknown>,
};
