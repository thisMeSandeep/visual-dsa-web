/**
 * Choice trees (docs/patterns.md PT-15): the model, its scene and its screen-reader text. Each
 * node is the path so far, and each line from it adds one more choice. Three problems share it:
 *
 * - subsets: letters, each added only after the ones before it. Every path is an answer.
 * - permutations: letters, any not used yet. A path with all of them is an answer.
 * - sum: numbers, smallest first, each used once, that add up to a target. A number bigger than
 *   what's left is cut, with every one after it.
 *
 * The whole tree is worked out when the model is made, so each node has its place from the start
 * and nothing moves as the search reaches them. Plain immutable data plus pure functions.
 */
import { config } from '@/config';

import type { ElementState, Scene, SceneElement } from '../../core/types';

export type ChoiceProblem = 'subsets' | 'permutations' | 'sum';

export type ChoiceNode = Readonly<{
  id: string;
  parent?: string;
  path: readonly string[];
  depth: number;
  column: number;
  /** A whole answer, a choice cut before it was explored, or neither. */
  kind: 'open' | 'answer' | 'cut';
  /** Sum: what's left to make. Below 0 when it's cut. */
  left?: number;
}>;

export type ChoiceModel = Readonly<{
  problem: ChoiceProblem;
  items: readonly string[];
  target?: number;
  /** Every node, in the order the search reaches them. The root, an empty path, is first. */
  nodes: readonly ChoiceNode[];
  /** How each node reached so far looks, by id. The others aren't drawn. */
  seen: Readonly<Record<string, ElementState>>;
}>;

/** Per-step highlights. */
export type ChoiceAnnotations = {
  /** The node the search is at: the way to it is orange, and its path is in the row. */
  at?: ChoiceNode;
  /** The last item of the path was just added. */
  added?: boolean;
};

const limits = config.patterns.backtracking;

/** What a problem may choose next from a path. */
function choicesAfter(
  problem: ChoiceProblem,
  items: readonly string[],
  path: readonly string[],
): readonly string[] {
  if (problem === 'permutations') return items.filter((item) => !path.includes(item));
  const last = path.at(-1);
  return last === undefined ? items : items.slice(items.indexOf(last) + 1);
}

/** The whole tree, leaves at columns 0, 1, 2… and each parent over the middle of its children. */
function planTree(
  problem: ChoiceProblem,
  items: readonly string[],
  target: number | undefined,
): ChoiceNode[] {
  const nodes: ChoiceNode[] = [];
  let leaves = 0;
  const visit = (path: readonly string[], left: number | undefined, parent?: string): number => {
    const id = ['choice', ...path].join('-');
    const place = nodes.length;
    const isCut = left !== undefined && left < 0;
    const isAnswer =
      problem === 'subsets' ||
      (problem === 'permutations' ? path.length === items.length : left === 0);
    const base = {
      id,
      path,
      depth: path.length,
      kind: isCut ? ('cut' as const) : isAnswer ? ('answer' as const) : ('open' as const),
      ...(parent === undefined ? {} : { parent }),
      ...(left === undefined ? {} : { left }),
    };
    nodes.push({ ...base, column: 0 });
    const columns: number[] = [];
    if (!isCut && left !== 0) {
      for (const item of choicesAfter(problem, items, path)) {
        const rest = left === undefined ? undefined : left - Number(item);
        columns.push(visit([...path, item], rest, id));
        // Sorted, so every number after one that's too big is too big as well.
        if (rest !== undefined && rest < 0) break;
      }
    }
    const column = columns.length === 0 ? leaves++ : (columns[0]! + columns.at(-1)!) / 2;
    nodes[place] = { ...base, column };
    return column;
  };
  visit([], target);
  return nodes;
}

/**
 * A problem with nothing explored yet, only the empty path. Throws RangeError for items that
 * repeat or don't fit. `shown` draws the whole tree from the start, to show what it looks like.
 */
export function createChoices(
  problem: ChoiceProblem,
  given: readonly string[],
  target?: number,
  shown = false,
): ChoiceModel {
  if (new Set(given).size !== given.length) throw new RangeError('Each item has to be different');
  const most = problem === 'sum' ? limits.numbers.max : limits.maxLetters;
  if (given.length > most) throw new RangeError(`At most ${most} items, so the tree fits`);
  let items = given;
  if (problem === 'sum') {
    if (target === undefined || target < 0) throw new RangeError('A sum needs a target, 0 or more');
    const { min, max } = limits.numbers.range;
    if (!given.every((item) => /^\d+$/.test(item) && Number(item) >= min && Number(item) <= max)) {
      throw new RangeError(`Use whole numbers from ${min} to ${max}`);
    }
    items = given.toSorted((a, b) => Number(a) - Number(b));
  }
  // Too many orders to draw: the trace says so instead.
  const nodes = tooManyOrders(problem, items)
    ? [{ id: 'choice', path: [], depth: 0, column: 0, kind: 'open' } satisfies ChoiceNode]
    : planTree(problem, items, problem === 'sum' ? target : undefined);
  return {
    problem,
    items,
    ...(problem === 'sum' ? { target } : {}),
    nodes,
    seen: Object.fromEntries((shown ? nodes : nodes.slice(0, 1)).map(({ id }) => [id, 'default'])),
  };
}

export const tooManyOrders = (problem: ChoiceProblem, items: readonly string[]) =>
  problem === 'permutations' && items.length > limits.maxOrderedLetters;

/** The same problem with nothing explored. */
export const clearedChoices = (model: ChoiceModel): ChoiceModel => ({
  ...model,
  seen: { [model.nodes[0]!.id]: 'default' },
});

/** A path as a box and the captions show it: "AB", "2+3", and "{}" or "start" when it's empty. */
export const pathText = (problem: ChoiceProblem, path: readonly string[]) =>
  path.length > 0
    ? path.join(problem === 'sum' ? '+' : '')
    : problem === 'subsets'
      ? '{}'
      : 'start';

const seenNodes = ({ nodes, seen }: ChoiceModel) => nodes.filter(({ id }) => seen[id]);
export const answersSoFar = (model: ChoiceModel) =>
  seenNodes(model).filter(({ id }) => model.seen[id] === 'found');
/** How many times the search has called itself: a cut choice is never explored. */
export const callsSoFar = (model: ChoiceModel) =>
  seenNodes(model).filter(({ kind }) => kind !== 'cut').length;

/**
 * Choices → scene for the `call-stack` renderer: a node in a `tree` slot for each path reached,
 * and the path being built as a row under it. Meta has the size of the whole tree (`columns`,
 * `levels`, `longestLabel`) and of the longest path (`rowRoom`), so the drawing never resizes.
 */
export function choicesToScene(
  model: ChoiceModel,
  { at, added = false }: ChoiceAnnotations = {},
): Scene {
  const { problem, nodes, seen, items } = model;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const trail = new Set<string>();
  for (let node = at; node; node = node.parent === undefined ? undefined : byId.get(node.parent)) {
    trail.add(node.id);
  }
  const started = at !== undefined || Object.values(seen).some((state) => state !== 'default');
  const reached = seenNodes(model);
  return {
    renderer: 'call-stack',
    elements: [
      ...reached.flatMap((node): SceneElement[] => [
        {
          kind: 'cell',
          id: node.id,
          value: pathText(problem, node.path),
          ...(node.left === undefined
            ? {}
            : { detail: node.kind === 'cut' ? 'too big' : `left ${node.left}` }),
          // A whole answer is green as soon as it's found. Every subset is one, so those wait.
          state:
            node.id === at?.id && (problem === 'subsets' || node.kind !== 'answer')
              ? 'active'
              : seen[node.id]!,
          slot: { type: 'tree', column: node.column, depth: node.depth },
        },
        ...(node.parent === undefined
          ? []
          : [
              {
                kind: 'edge' as const,
                id: `edge-${node.id}`,
                from: node.parent,
                to: node.id,
                directed: false,
                state: trail.has(node.id) ? ('active' as const) : ('default' as const),
              },
            ]),
      ]),
      ...(at?.path ?? []).map((item, index, path): SceneElement => ({
        kind: 'cell',
        id: `path-${index}-${item}`,
        value: item,
        state: added && index === path.length - 1 ? 'new' : 'default',
        slot: { type: 'row', row: 'path', index },
      })),
    ],
    meta: {
      problem,
      treeLabel: 'choices',
      columns: Math.max(...nodes.map(({ column }) => column)) + 1,
      levels: Math.max(...nodes.map(({ depth }) => depth)) + 1,
      longestLabel: Math.max(...nodes.map(({ path }) => pathText(problem, path).length)),
      rows: 'path',
      rowRoom: items.length,
      // For the sandbox's stat strip.
      size: items.length,
      ...(model.target === undefined ? {} : { target: model.target }),
      ...(started ? { answers: answersSoFar(model).length, calls: callsSoFar(model) } : {}),
      // For the screen-reader text.
      ...(at ? { at: at.path.join(', ') || 'empty' } : {}),
      ...(at?.left === undefined ? {} : { left: at.left }),
      found: answersSoFar(model)
        .map(({ path }) => pathText(problem, path))
        .join(', '),
    },
  };
}

/**
 * Screen-reader summary of a choice tree (F-1105): where the search is and what it has found,
 * e.g. "Choice tree. Path: 2, 3. Left to make: 3. Answers so far: 2+6. Cut: 2+5+6."
 */
export function describeChoices(scene: Scene): string {
  const { at, left, answers, found } = scene.meta ?? {};
  const tree = scene.elements.flatMap((element) =>
    element.kind === 'cell' && element.slot.type === 'tree' ? [element] : [],
  );
  const cut = tree.filter(({ state }) => state === 'dimmed').map(({ value }) => value);
  if (answers === undefined) {
    return tree.length === 1
      ? 'Choice tree with only the empty path.'
      : `Choice tree of ${tree.length} paths: ${tree.map(({ value }) => value).join(', ')}.`;
  }
  return [
    'Choice tree.',
    ...(at === undefined ? [] : [`Path: ${at}.`]),
    ...(left === undefined ? [] : [`Left to make: ${left}.`]),
    `Answers so far: ${found || 'none'}.`,
    ...(cut.length > 0 ? [`Cut: ${cut.join(', ')}.`] : []),
  ].join(' ');
}
