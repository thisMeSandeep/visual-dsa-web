/**
 * Backtracking on a tree of choices (docs/patterns.md PT-15): choose, explore, undo. The search is
 * the same depth-first walk for every problem; what differs is which choices come next, when a
 * path is an answer, and what can be cut (choice-tree.ts).
 *
 * `walk` gives every undo a step of its own, to show the three moves. The problems themselves undo
 * as far as they have to in one step, back to the last path with a choice left.
 *
 * Code line ids (backtracking sample): sub-save, sub-choose, sub-explore, sub-undo, sub-done;
 * perm-start, perm-save, perm-choose, perm-undo, perm-done; sum-start, sum-save, sum-cut,
 * sum-choose, sum-undo, sum-done. Caption keys: the `bt.*` keys in content/captions.ts.
 */
import { config } from '@/config';

import { runTrace, type Tracer } from '../../core/tracer';
import type { Caption, ElementState, Trace } from '../../core/types';
import {
  answersSoFar,
  callsSoFar,
  choicesToScene,
  clearedChoices,
  describeChoices,
  pathText,
  tooManyOrders,
  type ChoiceAnnotations,
  type ChoiceModel,
  type ChoiceNode,
} from './choice-tree';

type ChoiceTracer = Tracer<ChoiceModel, ChoiceAnnotations>;

/** "1 answer", "2 answers". */
const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? '' : 's'}`;

const LINES = { subsets: 'sub', permutations: 'perm', sum: 'sum' } as const;

const look = (t: ChoiceTracer, node: ChoiceNode, state: ElementState) =>
  t.update((model) => ({ ...model, seen: { ...model.seen, [node.id]: state } }));

/** What a node looks like once the search has moved on from it. */
const STATES: Record<ChoiceNode['kind'], ElementState> = {
  open: 'visited',
  answer: 'found',
  cut: 'dimmed',
};

/** How each problem tells a choice: the line of code, and what to say. */
function telling(model: ChoiceModel, node: ChoiceNode): { line: string; caption: Caption } {
  const { problem, items, target } = model;
  const item = node.path.at(-1) ?? '';
  const path = pathText(problem, node.path);
  const isRoot = node.depth === 0;
  const listed = items.join(', ');
  switch (problem) {
    case 'subsets':
      return {
        line: isRoot ? 'sub-save' : 'sub-choose',
        caption: { key: isRoot ? 'bt.sub.start' : 'bt.sub.choose', params: { item, path } },
      };
    case 'permutations':
      if (isRoot) {
        return {
          line: items.length === 0 ? 'perm-save' : 'perm-start',
          caption: {
            key: items.length === 0 ? 'bt.perm.empty' : 'bt.perm.start',
            params: { items: listed },
          },
        };
      }
      return {
        line: node.kind === 'answer' ? 'perm-save' : 'perm-choose',
        caption: {
          key: node.kind === 'answer' ? 'bt.perm.full' : 'bt.perm.choose',
          params: { item, path },
        },
      };
    case 'sum': {
      const left = node.left!;
      if (isRoot) {
        return {
          line: left === 0 ? 'sum-save' : 'sum-start',
          caption: {
            key: left === 0 ? 'bt.sum.zero' : 'bt.sum.start',
            params: { target: target!, items: listed || 'none' },
          },
        };
      }
      if (node.kind === 'cut') {
        const isLast = item === items.at(-1);
        return {
          line: 'sum-cut',
          caption: {
            key: isLast ? 'bt.sum.cut.last' : 'bt.sum.cut',
            params: { item, left: left + Number(item) },
          },
        };
      }
      return {
        line: node.kind === 'answer' ? 'sum-save' : 'sum-choose',
        caption: {
          key: node.kind === 'answer' ? 'bt.sum.found' : 'bt.sum.choose',
          params: { item, total: target! - left, left },
        },
      };
    }
  }
}

const varsAt = (t: ChoiceTracer, node: ChoiceNode) => ({
  path: `[${node.path.join(', ')}]`,
  ...(node.left === undefined ? {} : { left: node.left }),
  answers: answersSoFar(t.model).length,
});

/** The choices one at a time, with a step for every choose and every undo. Saves nothing. */
function walk(t: ChoiceTracer): undefined {
  const { nodes, items, problem } = t.model;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const parents = new Set(nodes.map(({ parent }) => parent));
  let at = nodes[0]!;
  look(t, at, 'visited');
  t.step({
    caption: { key: 'bt.walk.start', params: { items: items.join(', ') || 'none' } },
    annotations: { at },
    vars: { path: '[]' },
  });
  const undoTo = (parent: string | undefined) => {
    while (at.id !== parent && at.parent !== undefined) {
      const item = at.path.at(-1)!;
      at = byId.get(at.parent)!;
      t.count('writes');
      t.step({
        line: 'sub-undo',
        caption: { key: 'bt.walk.undo', params: { item, path: pathText(problem, at.path) } },
        annotations: { at },
        vars: { path: `[${at.path.join(', ')}]` },
      });
    }
  };
  for (const node of nodes.slice(1)) {
    undoTo(node.parent);
    at = node;
    look(t, node, 'visited');
    t.count('writes');
    t.step({
      line: parents.has(node.id) ? 'sub-explore' : 'sub-choose',
      caption: {
        key: parents.has(node.id) ? 'bt.walk.choose' : 'bt.walk.choose.last',
        params: { item: node.path.at(-1)!, path: pathText(problem, node.path) },
      },
      annotations: { at, added: true },
      vars: { path: `[${at.path.join(', ')}]` },
    });
  }
  undoTo(nodes[0]!.id);
  t.step({
    line: 'sub-done',
    caption: { key: 'bt.walk.done', params: { paths: count(nodes.length, 'path') } },
  });
  return undefined;
}

/** Runs the problem: returns how many answers it has. */
function solve(t: ChoiceTracer): number {
  const { problem, items, nodes, target } = t.model;
  const prefix = LINES[problem];
  if (tooManyOrders(problem, items)) {
    t.fail('backtracking.too-many', {
      key: 'bt.perm.many',
      params: {
        letters: items.length,
        orders: orders(items.length),
        max: config.patterns.backtracking.maxOrderedLetters,
      },
    });
    return 0;
  }
  const byId = new Map(nodes.map((node) => [node.id, node]));
  let at = nodes[0]!;
  for (const node of nodes) {
    const parent = node.parent === undefined ? undefined : byId.get(node.parent)!;
    if (parent && at !== parent) {
      const from = pathText(problem, at.path);
      t.count('writes', at.depth - parent.depth);
      at = parent;
      t.step({
        line: `${prefix}-undo`,
        caption: { key: 'bt.back', params: { from, to: pathText(problem, at.path) } },
        annotations: { at },
        vars: varsAt(t, at),
      });
    }
    look(t, node, STATES[node.kind]);
    if (problem === 'sum' && parent) t.count('comparisons');
    if (node.kind !== 'cut') {
      at = node;
      if (parent) t.count('writes');
    }
    t.step({
      ...telling(t.model, node),
      annotations: { at, added: node.kind !== 'cut' && parent !== undefined },
      vars: varsAt(t, at),
    });
  }
  const answers = answersSoFar(t.model).length;
  t.step({
    line: `${prefix}-done`,
    caption: {
      key:
        problem === 'subsets'
          ? 'bt.sub.done'
          : problem === 'permutations'
            ? 'bt.perm.done'
            : answers === 0
              ? 'bt.sum.none'
              : callsSoFar(t.model) === 2 ** items.length
                ? 'bt.sum.done.all'
                : 'bt.sum.done',
      params: {
        answers: count(answers, problem === 'sum' ? 'answer' : LABELS[problem]),
        product: items.map((_, i) => items.length - i).join(' × ') || '1',
        target: target ?? 0,
        calls: count(callsSoFar(t.model), 'call'),
        all: 2 ** items.length,
      },
    },
    vars: { answers },
  });
  return answers;
}

const LABELS = { subsets: 'subset', permutations: 'order' } as const;

/** How many orders n different things have: n!. */
const orders = (n: number): number => (n <= 1 ? 1 : n * orders(n - 1));

/** Runs a problem (or `walk`s its choices): the trace to play, and the model it leaves. */
export function traceChoices(
  model: ChoiceModel,
  operation: 'solve' | 'walk' = 'solve',
): { trace: Trace<number | undefined>; model: ChoiceModel } {
  return runTrace(
    {
      operation: `backtracking.${operation === 'walk' ? 'walk' : model.problem}`,
      model: clearedChoices(model),
      toScene: choicesToScene,
      describe: describeChoices,
    },
    (t): number | undefined => (operation === 'walk' ? walk(t) : solve(t)),
  );
}
