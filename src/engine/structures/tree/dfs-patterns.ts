/**
 * Tree DFS patterns (docs/patterns.md PT-12): one depth-first walk of a binary tree, where each
 * call answers a small question about its own subtree.
 *
 * - path sum: a value goes down. Each call gets the amount its path still needs, shown inside its
 *   node, and a leaf that needs exactly its own value ends a path that adds up to the target.
 * - height: a value comes up. Each call returns how many levels its subtree has, worked out from
 *   its children's answers. An empty subtree is 0 and a leaf 1, as in the AVL topic.
 * - diameter: both at once. A call still returns its height, but on the way it records the longest
 *   path that bends at its node (left + right, counted in edges).
 * - lowest common ancestor: each call returns p, q or their ancestor if it's in its subtree, else
 *   null. The node that hears back from both sides is the answer.
 *
 * What a call returned is a marker by its node, which appears when the call finishes and stays.
 * The "call stack" row under the tree holds the calls still waiting, O(h) of them at most. A leaf
 * is called and answers in one step; calls on empty children are part of their parent's step.
 *
 * Code line ids (tree-dfs-patterns sample): ps-null, ps-leaf, ps-down, ps-up (path sum); h-null,
 * h-down, h-up (height); d-start, d-down, d-best, d-up, d-done (diameter); l-null, l-hit, l-down,
 * l-both, l-up (lowest common ancestor). Caption keys: the `tdfs.*` keys in content/captions.ts.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Scene, Trace } from '../../core/types';
import { describeTree } from './describe';
import {
  height as edgesDown,
  isLeaf,
  levelOrderIds,
  longestPath,
  nodeById,
  type TreeModel,
  type TreeNode,
} from './model';
import { treeToScene, type TreeAnnotations } from './to-scene';

export type TreeDfsOperation =
  | { type: 'pathSum'; target: number }
  | { type: 'height' }
  | { type: 'diameter' }
  | { type: 'lca'; p: string; q: string };

type DfsTracer = Tracer<TreeModel, TreeAnnotations>;
type StepText = { line?: string; key: string; params?: Record<string, string | number> };

/**
 * A tree scene that gives its height in levels, as this topic's answers do: a leaf is 1. (The
 * other tree topics count the edges down, where a leaf is 0.)
 */
export function treeDfsToScene(model: TreeModel, annotations?: TreeAnnotations): Scene {
  const scene = treeToScene(model, annotations);
  return { ...scene, meta: { ...scene.meta, levels: edgesDown(model) + 1 } };
}

/** What a lowest common ancestor call returns when it found nothing. */
const NOTHING = 'null';

/** A number as the canvas and captions show it, with a real minus sign. */
const numberText = (n: number) => (n < 0 ? `−${-n}` : String(n));

/**
 * The walk so far: the calls still waiting, what each finished one returned, and what each was
 * given. Every step's highlights come from it.
 */
class Walk {
  /** Node ids of the calls in progress, the root's first. */
  private readonly calls: string[] = [];
  private readonly returned: Record<string, string> = {};
  private readonly given: Record<string, string> = {};
  facts: Record<string, number | string> = {};

  constructor(
    private readonly t: DfsTracer,
    private readonly options: {
      /** The longest text a call can return, in characters. */
      room: number;
      /** What the second line in each node is, for path sum. */
      given?: string;
      /** Names drawn under fixed nodes (p and q) instead of `cur` under the current one. */
      names?: Readonly<Record<string, string>>;
    },
  ) {}

  enter(id: string, given?: string) {
    this.calls.push(id);
    if (given !== undefined) this.given[id] = given;
    this.t.count('reads');
  }

  /** Marks what the current call returned. It leaves the call stack after the step showing it. */
  answer(id: string, text: string) {
    this.returned[id] = text;
  }

  leave() {
    this.calls.pop();
  }

  look(extra: Partial<TreeAnnotations> = {}, found: readonly string[] = []): TreeAnnotations {
    const current = this.calls.at(-1) ?? null;
    const highlight: Record<string, ElementState> = {};
    for (const id of Object.keys(this.returned)) highlight[id] = 'visited';
    if (current !== null) highlight[current] = 'active';
    for (const id of found) highlight[id] = 'found';
    return {
      highlight,
      // The way back up to the root: every call on it is waiting for this one.
      edges: Object.fromEntries(this.calls.slice(1).map((id) => [id, 'active'])),
      pointers: this.options.names ?? { cur: current },
      rows: { calls: [...this.calls] },
      returned: {
        values: { ...this.returned },
        room: this.options.room,
        found,
        ...(current !== null && this.returned[current] !== undefined ? { fresh: current } : {}),
      },
      ...(this.options.given === undefined
        ? {}
        : { given: { label: this.options.given, values: { ...this.given } } }),
      facts: { ...this.facts },
      ...extra,
    };
  }

  step({ line, key, params }: StepText, annotations: TreeAnnotations = this.look()) {
    this.t.step({
      ...(line === undefined ? {} : { line }),
      caption: { key, ...(params === undefined ? {} : { params }) },
      annotations,
    });
  }
}

const valueOf = (model: TreeModel, id: string | null) => nodeById(model, id)?.value ?? NOTHING;

/** The edges along a path of node ids, top down: each named by the child it leads to. */
const pathEdges = (ids: readonly string[], state: ElementState) =>
  Object.fromEntries(ids.slice(1).map((id) => [id, state]));

/* Path sum -------------------------------------------------------------------------------------- */

function pathSum(t: DfsTracer, target: number): string {
  const walk = new Walk(t, { room: String(false).length, given: 'Still needs' });
  walk.facts = { target };
  const root = nodeById(t.model, t.model.root);
  const answer = (result: boolean) => {
    walk.facts = { target, answer: String(result) };
    return String(result);
  };
  if (!root) {
    const result = answer(false);
    walk.step({ line: 'ps-null', key: 'tdfs.path.empty' });
    return result;
  }
  walk.step({ key: 'tdfs.path.start', params: { target } });

  /** The path from this node down to a leaf that adds up to `need`, or undefined. */
  const visit = (node: TreeNode, need: number): string[] | undefined => {
    const { id, value } = node;
    walk.enter(id, numberText(need));
    const finish = (path: string[] | undefined, text: StepText) => {
      walk.answer(id, String(path !== undefined));
      walk.step(text);
      walk.leave();
      return path;
    };
    if (isLeaf(node)) {
      t.count('comparisons');
      const matches = Number(value) === need;
      return finish(matches ? [id] : undefined, {
        line: 'ps-leaf',
        key: matches ? 'tdfs.path.leaf.true' : 'tdfs.path.leaf.false',
        params: { value, need: numberText(need) },
      });
    }

    const rest = need - Number(value);
    const left = nodeById(t.model, node.left);
    const right = nodeById(t.model, node.right);
    walk.step({
      line: 'ps-down',
      key: 'tdfs.path.down',
      params: { value, need: numberText(need), rest: numberText(rest) },
    });
    const below = (left && visit(left, rest)) ?? (right && visit(right, rest));
    if (below) {
      const skipped = left && right && below[0] === left.id;
      return finish([id, ...below], {
        line: 'ps-up',
        key: skipped ? 'tdfs.path.up.skip' : 'tdfs.path.up.true',
        params: {
          value,
          child: valueOf(t.model, below[0]!),
          ...(skipped ? { other: right.value } : {}),
        },
      });
    }
    return finish(undefined, {
      line: 'ps-up',
      key: left && right ? 'tdfs.path.up.false' : 'tdfs.path.up.false.one',
      params: { value, child: (left ?? right)!.value },
    });
  };

  const path = visit(root, target);
  const result = answer(path !== undefined);
  if (path) {
    walk.step(
      {
        key: 'tdfs.path.done.true',
        params: { path: path.map((id) => valueOf(t.model, id)).join(' → '), target },
      },
      walk.look({ edges: pathEdges(path, 'found') }, path),
    );
  } else {
    walk.step({ key: 'tdfs.path.done.false', params: { target } });
  }
  return result;
}

/* Height and diameter --------------------------------------------------------------------------- */

/** Every height is a whole number of levels, at most one per node. */
const heightRoom = (t: DfsTracer) => String(t.model.nodes.length).length;

function height(t: DfsTracer): string {
  const walk = new Walk(t, { room: heightRoom(t) });
  const root = nodeById(t.model, t.model.root);
  if (!root) {
    walk.step({ line: 'h-null', key: 'tdfs.height.empty' });
    return '0';
  }

  const visit = (node: TreeNode | undefined): number => {
    if (!node) return 0;
    const { id, value } = node;
    walk.enter(id);
    if (isLeaf(node)) {
      walk.answer(id, '1');
      walk.step({ line: 'h-up', key: 'tdfs.height.leaf', params: { value } });
      walk.leave();
      return 1;
    }
    walk.step({ line: 'h-down', key: 'tdfs.height.down', params: { value } });
    const left = visit(nodeById(t.model, node.left));
    const right = visit(nodeById(t.model, node.right));
    t.count('comparisons');
    const result = 1 + Math.max(left, right);
    walk.answer(id, String(result));
    walk.step({
      line: 'h-up',
      key: 'tdfs.height.up',
      params: { value, left, right, result },
    });
    walk.leave();
    return result;
  };

  const result = visit(root);
  walk.facts = { answer: result };
  walk.step({ key: 'tdfs.height.done', params: { result } });
  return String(result);
}

function diameter(t: DfsTracer): string {
  const walk = new Walk(t, { room: heightRoom(t) });
  const root = nodeById(t.model, t.model.root);
  if (!root) {
    walk.step({ line: 'd-start', key: 'tdfs.diameter.empty' });
    return '0';
  }
  let best = 0;
  let bestPath: string[] = [root.id];
  let bend = root.id;
  walk.facts = { best };
  walk.step({ line: 'd-start', key: 'tdfs.diameter.start' });

  /** The longest path that bends at `node`, from its deepest left leaf to its deepest right. */
  const pathThrough = (node: TreeNode) => [
    ...longestPath(t.model, node.left).reverse(),
    node.id,
    ...longestPath(t.model, node.right),
  ];
  /** A bent path's edges: every node on it but the bend, named by the child each leads to. */
  const bentEdges = (path: readonly string[], at: string, state: ElementState) =>
    Object.fromEntries(path.filter((id) => id !== at).map((id) => [id, state]));

  const visit = (node: TreeNode | undefined): number => {
    if (!node) return 0;
    const { id, value } = node;
    walk.enter(id);
    if (isLeaf(node)) {
      walk.answer(id, '1');
      walk.step({ line: 'd-up', key: 'tdfs.diameter.leaf', params: { value } });
      walk.leave();
      return 1;
    }
    walk.step({ line: 'd-down', key: 'tdfs.diameter.down', params: { value } });
    const left = visit(nodeById(t.model, node.left));
    const right = visit(nodeById(t.model, node.right));

    const through = left + right;
    const path = pathThrough(node);
    const better = through > best;
    t.count('comparisons');
    const before = best;
    if (better) {
      best = through;
      bestPath = path;
      bend = id;
      t.count('writes');
    }
    walk.facts = { best };
    const look = walk.look();
    walk.step(
      {
        line: 'd-best',
        key: better ? 'tdfs.diameter.better' : 'tdfs.diameter.not-better',
        params: { value, left, right, through, ...(better ? {} : { best: before }) },
      },
      // "Look here" is the path that bends at this node, not the way up to the root.
      {
        ...look,
        highlight: {
          ...look.highlight,
          ...Object.fromEntries(path.map((on) => [on, 'active'] as const)),
        },
        edges: bentEdges(path, id, 'active'),
      },
    );

    t.count('comparisons');
    const result = 1 + Math.max(left, right);
    walk.answer(id, String(result));
    walk.step({
      line: 'd-up',
      key: id === root.id ? 'tdfs.diameter.up.root' : 'tdfs.diameter.up',
      params: { value, left, right, result, best },
    });
    walk.leave();
    return result;
  };

  visit(root);
  walk.facts = { best, answer: best };
  const found = walk.look({ edges: bentEdges(bestPath, bend, 'found') });
  walk.step(
    {
      line: 'd-done',
      key: 'tdfs.diameter.done',
      params: { best, path: bestPath.map((id) => valueOf(t.model, id)).join(' – ') },
    },
    {
      ...found,
      highlight: {
        ...found.highlight,
        ...Object.fromEntries(bestPath.map((id) => [id, 'found'] as const)),
      },
    },
  );
  return String(best);
}

/* Lowest common ancestor ------------------------------------------------------------------------ */

function lowestCommonAncestor(t: DfsTracer, p: string, q: string): string | undefined {
  const root = nodeById(t.model, t.model.root);
  if (!root) {
    t.step({ line: 'l-null', caption: { key: 'tdfs.lca.empty' } });
    return undefined;
  }
  // Values can repeat in a plain tree: p and q are the first nodes with theirs, level by level.
  const order = levelOrderIds(t.model);
  const idOf = (value: string) => order.find((id) => valueOf(t.model, id) === value);
  const [pId, qId] = [idOf(p), idOf(q)];
  if (pId === undefined || qId === undefined) {
    t.fail(
      'tree.not-found',
      { key: 'tdfs.lca.missing', params: { value: pId === undefined ? p : q } },
      { annotations: { container: 'error' } },
    );
    return undefined;
  }

  const room = Math.max(NOTHING.length, ...t.model.nodes.map((node) => node.value.length));
  const walk = new Walk(t, { room, names: pId === qId ? { 'p, q': pId } : { p: pId, q: qId } });
  walk.step({ key: 'tdfs.lca.start', params: { p, q } });

  const visit = (node: TreeNode | undefined): string | null => {
    if (!node) return null;
    const { id, value } = node;
    walk.enter(id);
    const finish = (result: string | null, text: StepText) => {
      walk.answer(id, valueOf(t.model, result));
      walk.step(text);
      walk.leave();
      return result;
    };
    t.count('comparisons');
    if (id === pId || id === qId) {
      return finish(id, {
        line: 'l-hit',
        key: isLeaf(node) ? 'tdfs.lca.hit.leaf' : 'tdfs.lca.hit',
        params: { value },
      });
    }
    if (isLeaf(node))
      return finish(null, { line: 'l-up', key: 'tdfs.lca.leaf', params: { value } });

    walk.step({ line: 'l-down', key: 'tdfs.lca.down', params: { value, p, q } });
    const left = visit(nodeById(t.model, node.left));
    const right = visit(nodeById(t.model, node.right));
    if (left !== null && right !== null) {
      return finish(id, {
        line: 'l-both',
        key: 'tdfs.lca.both',
        params: { value, left: valueOf(t.model, left), right: valueOf(t.model, right) },
      });
    }
    const result = left ?? right;
    return finish(result, {
      line: 'l-up',
      key: result === null ? 'tdfs.lca.none' : 'tdfs.lca.one',
      params: { value, result: valueOf(t.model, result) },
    });
  };

  const answer = visit(root)!;
  const result = valueOf(t.model, answer);
  walk.facts = { answer: result };
  // p and q were found on the two sides of the answer, or one of them is the answer itself.
  const key =
    pId === qId
      ? 'tdfs.lca.done.same'
      : answer === pId || answer === qId
        ? 'tdfs.lca.done.itself'
        : 'tdfs.lca.done';
  walk.step(
    { key, params: { p, q, result, other: answer === pId ? q : p } },
    walk.look({}, [answer]),
  );
  return result;
}

/** Runs one pattern on `model`, which it never changes: the trace to play, and the answer. */
export function traceTreeDfs(
  model: TreeModel,
  operation: TreeDfsOperation,
): { trace: Trace<string | undefined>; model: TreeModel } {
  return runTrace(
    {
      operation: `tree-dfs.${operation.type}`,
      model,
      toScene: treeDfsToScene,
      describe: describeTree,
    },
    (t): string | undefined => {
      switch (operation.type) {
        case 'pathSum':
          return pathSum(t, operation.target);
        case 'height':
          return height(t);
        case 'diameter':
          return diameter(t);
        case 'lca':
          return lowestCommonAncestor(t, operation.p, operation.q);
      }
    },
  );
}
