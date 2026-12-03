import { describe, it, expect } from 'vitest';
import type { Scene, SceneElement, Step } from '../../core/types';
import { createGraph, traceGraph, type GraphModel, type GraphOperation } from './index';

const PLACES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.66, 0.08],
  E: [0.66, 0.92],
  F: [0.94, 0.5],
} as const;
const COURSES = createGraph({
  nodes: PLACES,
  edges: ['A-C', 'B-C', 'B-D', 'C-E', 'D-E', 'E-F'],
  directed: true,
});
const CYCLE = createGraph({
  nodes: PLACES,
  edges: ['A-C', 'B-C', 'B-D', 'C-E', 'D-E', 'E-F', 'F-C'],
  directed: true,
});
const ROADS = createGraph({
  nodes: PLACES,
  edges: ['A-B:4', 'A-C:1', 'B-C:2', 'B-D:5', 'C-E:9', 'D-E:3', 'D-F:6', 'E-F:3'],
  weighted: true,
});
const NEGATIVE = createGraph({
  nodes: { A: [0.1, 0.5], B: [0.6, 0.1], C: [0.6, 0.9] },
  edges: ['A-B:2', 'A-C:4', 'C-B:-3'],
  weighted: true,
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
const lines = (steps: readonly Step[], line: string) =>
  steps.filter((step) => step.codeLine === line).length;

describe('topological sort', () => {
  it('writes each vertex’s in-degree into it', () => {
    const end = last(run(COURSES, { type: 'inDegrees' }).steps).scene;
    expect(['A', 'B', 'C', 'D', 'E', 'F'].map((label) => node(end, label).detail)).toEqual([
      '0',
      '0',
      '2',
      '1',
      '2',
      '1',
    ]);
  });

  it('orders the vertices so every edge points forward, removing edges as it goes', () => {
    const trace = run(COURSES, { type: 'topoSort' });
    expect(trace.result).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    const end = last(trace.steps).scene;
    expect(row(end, 'order')).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(row(end, 'queue')).toEqual([]);
    // Every edge has been removed, and every in-degree has reached 0.
    expect(end.elements.filter((e) => e.kind === 'edge' && e.state !== 'dimmed')).toEqual([]);
    expect(lines(trace.steps, 'topo-ready')).toBe(4);
    expect(lines(trace.steps, 'topo-drop')).toBe(2);
  });

  it('gets stuck on a cycle, and marks what’s left', () => {
    const trace = run(CYCLE, { type: 'topoSort' });
    expect(trace.result).toBeUndefined();
    const end = last(trace.steps);
    expect(end.codeLine).toBe('topo-cycle');
    expect(row(end.scene, 'order')).toEqual(['A', 'B', 'D']);
    expect(['C', 'E', 'F'].map((label) => node(end.scene, label).state)).toEqual([
      'error',
      'error',
      'error',
    ]);
  });

  it('refuses an undirected graph', () => {
    const undirected = createGraph({ nodes: PLACES, edges: ['A-B'] });
    expect(run(undirected, { type: 'topoSort' }).error?.code).toBe('topo.undirected');
    expect(run(undirected, { type: 'inDegrees' }).error?.code).toBe('topo.undirected');
  });
});

describe('Dijkstra', () => {
  const table = (scene: Scene) =>
    Object.fromEntries(
      ['A', 'B', 'C', 'D', 'E', 'F'].map((label) => [label, row(scene, label).join(' ')]),
    );

  it('fills the distance table: the cheapest distance to each vertex and where it came from', () => {
    const trace = run(ROADS, { type: 'dijkstra', from: 'A' });
    const end = last(trace.steps).scene;
    expect(end.meta?.tableSide).toBe('right');
    expect(end.meta?.columns).toBe('dist|via');
    expect(table(end)).toEqual({
      A: '0 –',
      B: '3 C',
      C: '1 A',
      D: '8 B',
      E: '10 C',
      F: '13 E',
    });
    expect(captionKey(last(trace.steps))).toBe('dij.done');
  });

  it('starts with the start at 0 and every other vertex at ∞', () => {
    const start = run(ROADS, { type: 'distanceTable', from: 'A' }).steps[0]!.scene;
    expect(table(start)).toMatchObject({ A: '0 –', B: '∞ –', F: '∞ –' });
  });

  it('settles vertices closest first, skipping old queue entries', () => {
    const trace = run(ROADS, { type: 'dijkstra', from: 'A' });
    const settled = trace.steps
      .filter((step) => step.codeLine === 'dij-pop')
      .map((step) => step.vars?.node);
    expect(settled).toEqual(['A', 'C', 'B', 'D', 'E', 'F']);
    // B and F were each improved once, so each left an old entry behind.
    expect(lines(trace.steps, 'dij-stale')).toBe(2);
    expect(lines(trace.steps, 'dij-keep')).toBe(1);
    // The priority queue is drawn smallest first, each entry with its distance.
    const queues = trace.steps.map((step) =>
      cells(step.scene)
        .filter((cell) => cell.slot.type === 'row' && cell.slot.row === 'priority queue')
        .map((cell) => Number(cell.detail)),
    );
    for (const queue of queues) expect(queue).toEqual([...queue].sort((a, b) => a - b));
  });

  it('finds the cheapest path, shown in full or read from a finished run', () => {
    const full = run(ROADS, { type: 'cheapestPath', from: 'A', to: 'F' });
    expect(full.result).toEqual(['A', 'C', 'E', 'F']);
    expect(lines(full.steps, 'dij-found')).toBe(1);
    const read = run(ROADS, { type: 'readPath', from: 'A', to: 'F' });
    expect(read.result).toEqual(['A', 'C', 'E', 'F']);
    expect(read.steps).toHaveLength(5);
    expect(run(ROADS, { type: 'cheapestPath', from: 'D', to: 'D' }).result).toEqual(['D']);
  });

  it('says when a vertex can’t be reached', () => {
    const apart = createGraph({ nodes: PLACES, edges: ['A-B:2', 'C-D:1'], weighted: true });
    expect(captionKey(last(run(apart, { type: 'dijkstra', from: 'A' }).steps))).toBe(
      'dij.done.unreached',
    );
    const none = run(apart, { type: 'cheapestPath', from: 'A', to: 'D' });
    expect(none.result).toBeUndefined();
    expect(last(none.steps).codeLine).toBe('path-none');
  });

  it('settles too soon with a negative edge, and says the answer is wrong', () => {
    const trace = run(NEGATIVE, { type: 'dijkstra', from: 'A' });
    expect(trace.steps.some((step) => captionKey(step) === 'dij.settled.late')).toBe(true);
    const end = last(trace.steps);
    expect(captionKey(end)).toBe('dij.done.wrong');
    expect(row(end.scene, 'B')).toEqual(['2', 'A']);
    expect(node(end.scene, 'B').state).toBe('error');
  });

  it('refuses an empty graph or a missing vertex', () => {
    expect(run(createGraph(), { type: 'dijkstra', from: 'A' }).error?.code).toBe('graph.empty');
    expect(run(ROADS, { type: 'cheapestPath', from: 'A', to: 'J' }).error?.code).toBe(
      'graph.missing',
    );
  });
});
