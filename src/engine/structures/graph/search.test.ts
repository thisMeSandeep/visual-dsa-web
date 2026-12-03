import { describe, it, expect } from 'vitest';
import type { Scene, SceneElement, Step } from '../../core/types';
import { createGraph, traceGraph, type GraphModel, type GraphOperation } from './index';

/**
 *     B ── D
 *    /    /│\
 *   A    / │ F
 *    \  /  │/
 *     C ── E
 */
const PLACES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.64, 0.08],
  E: [0.64, 0.92],
  F: [0.94, 0.5],
} as const;
const RING = createGraph({
  nodes: PLACES,
  edges: ['A-B', 'A-C', 'B-D', 'C-D', 'C-E', 'D-F', 'E-F'],
});
const TREE = createGraph({ nodes: PLACES, edges: ['A-B', 'A-C', 'B-D', 'C-E', 'D-F'] });
const PIECES = createGraph({
  nodes: { A: [0, 0], B: [0.3, 0], C: [0, 0.5], D: [0.6, 0], E: [0.6, 0.5], F: [1, 1] },
  edges: ['A-B', 'A-C', 'D-E'],
});
const DAG = createGraph({
  nodes: PLACES,
  edges: ['A-B', 'A-C', 'B-D', 'C-D', 'D-F'],
  directed: true,
});
const LOOP = createGraph({
  nodes: PLACES,
  edges: ['A-B', 'B-D', 'D-E', 'E-C', 'C-D'],
  directed: true,
});

const run = (graph: GraphModel, operation: GraphOperation) => traceGraph(graph, operation).trace;
const last = (steps: readonly Step[]) => steps.at(-1)!;
type Cell = Extract<SceneElement, { kind: 'cell' }>;
const cells = (scene: Scene) => scene.elements.filter((e): e is Cell => e.kind === 'cell');
const row = (scene: Scene, label: string) =>
  cells(scene)
    .filter((cell) => cell.slot.type === 'row' && cell.slot.row === label)
    .map((cell) => cell.value);
const node = (scene: Scene, label: string) =>
  cells(scene).find((cell) => cell.slot.type === 'point' && cell.value === label)!;
const captionKey = (step: Step) => ('key' in step.caption ? step.caption.key : undefined);

describe('breadth-first search', () => {
  it('visits level by level, writing each vertex’s distance', () => {
    const trace = run(RING, { type: 'bfs', from: 'A' });
    expect(trace.result).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    const end = last(trace.steps).scene;
    expect(row(end, 'visit order')).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(row(end, 'queue')).toEqual([]);
    expect(['A', 'B', 'C', 'D', 'E', 'F'].map((label) => node(end, label).detail)).toEqual([
      '0',
      '1',
      '1',
      '2',
      '2',
      '3',
    ]);
  });

  it('queues each vertex once, skipping ones already seen', () => {
    const trace = run(RING, { type: 'bfs', from: 'A' });
    expect(trace.steps.filter((step) => step.codeLine === 'bfs-discover')).toHaveLength(5);
    // Every edge is looked at from both ends: 14 checks, 5 of them finding a new vertex.
    expect(trace.steps.filter((step) => step.codeLine === 'bfs-skip')).toHaveLength(9);
    const queues = trace.steps.map((step) => row(step.scene, 'queue'));
    expect(queues).toContainEqual(['B', 'C']);
    for (const queue of queues) expect(new Set(queue).size).toBe(queue.length);
  });

  it('follows one-way edges forwards only, and says what it never reached', () => {
    const trace = run(DAG, { type: 'bfs', from: 'B' });
    expect(trace.result).toEqual(['B', 'D', 'F']);
    expect(captionKey(last(trace.steps))).toBe('graph.bfs.done.unreached');
  });

  it('finds the path with the fewest edges, and says when there is none', () => {
    expect(run(RING, { type: 'path', from: 'A', to: 'F' }).result).toEqual(['A', 'B', 'D', 'F']);
    expect(run(RING, { type: 'path', from: 'E', to: 'B' }).result).toEqual(['E', 'C', 'A', 'B']);
    expect(run(RING, { type: 'path', from: 'C', to: 'C' }).result).toEqual(['C']);
    const none = run(PIECES, { type: 'path', from: 'A', to: 'E' });
    expect(none.result).toBeUndefined();
    expect(last(none.steps).codeLine).toBe('path-none');
  });

  it('stops searching once it takes the target off the queue', () => {
    const trace = run(RING, { type: 'path', from: 'A', to: 'B' });
    expect(trace.steps.find((step) => step.codeLine === 'bfs-found')).toBeDefined();
    expect(row(last(trace.steps).scene, 'visit order')).toEqual(['A', 'B']);
  });

  it('shows the levels, then the BFS tree with the other edges dimmed', () => {
    const levels = run(RING, { type: 'levels', from: 'A' });
    expect(levels.steps).toHaveLength(5);
    const tree = run(RING, { type: 'bfsTree', from: 'A' });
    const edges = last(tree.steps).scene.elements.filter((e) => e.kind === 'edge');
    expect(edges.filter((e) => e.kind === 'edge' && e.state === 'visited')).toHaveLength(5);
    expect(edges.filter((e) => e.kind === 'edge' && e.state === 'dimmed')).toHaveLength(2);
  });

  it('refuses an empty graph or a missing start', () => {
    expect(run(createGraph(), { type: 'bfs', from: 'A' }).error?.code).toBe('graph.empty');
    expect(run(RING, { type: 'bfs', from: 'J' }).error?.code).toBe('graph.missing');
    expect(run(RING, { type: 'path', from: 'A', to: 'J' }).error?.code).toBe('graph.missing');
  });
});

describe('depth-first search', () => {
  it('goes deep first, then backtracks, with the calls in a call stack row', () => {
    const trace = run(RING, { type: 'dfs', from: 'A' });
    expect(row(last(trace.steps).scene, 'visit order')).toEqual(['A', 'B', 'D', 'C', 'E', 'F']);
    const stacks = trace.steps.map((step) => row(step.scene, 'call stack'));
    expect(Math.max(...stacks.map((stack) => stack.length))).toBe(6);
    expect(trace.steps.filter((step) => step.codeLine === 'dfs-return')).toHaveLength(6);
  });

  it('visits in the same order with a stack of its own', () => {
    for (const graph of [RING, TREE, PIECES, DAG, LOOP]) {
      for (const from of ['A', 'C']) {
        const recursive = run(graph, { type: 'dfs', from });
        const iterative = run(graph, { type: 'dfsIterative', from });
        expect(row(last(iterative.steps).scene, 'visit order')).toEqual(
          row(last(recursive.steps).scene, 'visit order'),
        );
      }
    }
  });

  it('can push a vertex twice, and skips it the second time', () => {
    const trace = run(RING, { type: 'dfsIterative', from: 'A' });
    expect(trace.steps.filter((step) => step.codeLine === 'iter-skip')).toHaveLength(2);
    expect(row(last(trace.steps).scene, 'stack')).toEqual([]);
  });

  it('finds a cycle through an edge back onto the path, ignoring the way it came', () => {
    expect(run(RING, { type: 'cycle' }).result).toEqual(['A', 'B', 'D', 'C', 'A']);
    const tree = run(TREE, { type: 'cycle' });
    expect(tree.result).toBeUndefined();
    expect(captionKey(last(tree.steps))).toBe('graph.cycle.none');
  });

  it('finds a directed cycle only along the edges’ direction', () => {
    expect(run(LOOP, { type: 'cycle' }).result).toEqual(['D', 'E', 'C', 'D']);
    const dag = run(DAG, { type: 'cycle' });
    expect(dag.result).toBeUndefined();
    expect(captionKey(last(dag.steps))).toBe('graph.cycle.none.directed');
    // D is reached twice in the DAG (from B and from C), but it isn't on the path the second time.
    expect(dag.steps.some((step) => captionKey(step) === 'graph.cycle.finished')).toBe(true);
  });

  it('numbers the connected components', () => {
    const trace = run(PIECES, { type: 'components' });
    expect(trace.result).toBe(3);
    const end = last(trace.steps).scene;
    expect(['A', 'B', 'C', 'D', 'E', 'F'].map((label) => node(end, label).detail)).toEqual([
      '1',
      '1',
      '1',
      '2',
      '2',
      '3',
    ]);
    expect(run(RING, { type: 'components' }).result).toBe(1);
    expect(run(DAG, { type: 'components' }).error?.code).toBe('graph.comp.directed');
  });
});

describe('graph basics', () => {
  it('lists a vertex’s neighbours, out-neighbours when directed', () => {
    const step = run(RING, { type: 'neighbours', from: 'C' }).steps[0]!;
    expect(
      cells(step.scene)
        .filter((c) => c.state === 'new')
        .map((c) => c.value),
    ).toEqual(['A', 'D', 'E']);
    const directed = run(DAG, { type: 'neighbours', from: 'C' }).steps[0]!;
    expect(
      cells(directed.scene)
        .filter((c) => c.state === 'new')
        .map((c) => c.value),
    ).toEqual(['D']);
  });

  it('writes degrees into the vertices, as in/out when directed', () => {
    const end = last(run(RING, { type: 'degrees' }).steps).scene;
    expect(node(end, 'C').detail).toBe('3');
    expect(node(last(run(DAG, { type: 'degrees' }).steps).scene, 'D').detail).toBe('2/1');
  });

  it('builds the adjacency list edge by edge, both ends when undirected', () => {
    const steps = run(TREE, { type: 'adjacencyList' }).steps;
    const end = last(steps).scene;
    expect(end.meta?.table).toBe('A|B|C|D|E|F');
    expect(row(end, 'A')).toEqual(['B', 'C']);
    expect(row(end, 'D')).toEqual(['B', 'F']);
    expect(row(last(run(DAG, { type: 'adjacencyList' }).steps).scene, 'D')).toEqual(['F']);
  });

  it('fills the adjacency matrix, symmetric when undirected, with weights if any', () => {
    const end = last(run(TREE, { type: 'adjacencyMatrix' }).steps).scene;
    expect(end.meta?.columns).toBe('A|B|C|D|E|F');
    expect(row(end, 'A')).toEqual(['0', '1', '1', '0', '0', '0']);
    expect(row(end, 'B')).toEqual(['1', '0', '0', '1', '0', '0']);
    const weighted = createGraph({
      nodes: { A: [0, 0], B: [1, 0] },
      edges: ['A-B:7'],
      weighted: true,
    });
    expect(row(last(run(weighted, { type: 'adjacencyMatrix' }).steps).scene, 'B')).toEqual([
      '7',
      '0',
    ]);
  });

  it('tells a path from a cycle, and stops at a missing edge', () => {
    const key = (through: string[]) => captionKey(last(run(RING, { type: 'walk', through }).steps));
    expect(key(['A', 'B', 'D', 'F'])).toBe('graph.walk.path');
    expect(key(['A', 'B', 'D', 'C', 'A'])).toBe('graph.walk.cycle');
    expect(key(['A', 'B', 'A'])).toBe('graph.walk.repeats');
    expect(run(RING, { type: 'walk', through: ['A', 'F'] }).error?.code).toBe('graph.walk.missing');
    expect(run(RING, { type: 'walk', through: ['A'] }).error?.code).toBe('graph.walk.short');
  });
});
