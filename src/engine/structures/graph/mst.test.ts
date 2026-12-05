import { describe, it, expect } from 'vitest';
import type { Scene, SceneElement, Step } from '../../core/types';
import { createGraph, traceGraph, type GraphModel, type GraphOperation } from './index';
import { MST } from './mst';

const PLACES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.66, 0.08],
  E: [0.66, 0.92],
  F: [0.94, 0.5],
} as const;
//   MST: B–C 1, A–C 2, D–E 2, E–F 3, B–D 5 = 13. A–B 4 would close A–B–C.
const NETWORK = createGraph({
  nodes: PLACES,
  edges: ['A-B:4', 'A-C:2', 'B-C:1', 'B-D:5', 'C-D:8', 'C-E:10', 'D-E:2', 'D-F:6', 'E-F:3'],
  weighted: true,
});
const PIECES = createGraph({
  nodes: PLACES,
  edges: ['A-B:2', 'B-C:3', 'A-C:1', 'D-E:4', 'E-F:1'],
  weighted: true,
});

const run = (graph: GraphModel, operation: GraphOperation) => traceGraph(graph, operation);
const last = (steps: readonly Step[]) => steps.at(-1)!;
type Cell = Extract<SceneElement, { kind: 'cell' }>;
type Edge = Extract<SceneElement, { kind: 'edge' }>;
const cells = (scene: Scene) => scene.elements.filter((e): e is Cell => e.kind === 'cell');
const row = (scene: Scene, label: string) =>
  cells(scene)
    .filter((cell) => cell.slot.type === 'row' && cell.slot.row === label)
    .map((cell) => cell.value);
const edgesIn = (scene: Scene, state: string) =>
  scene.elements
    .filter((e): e is Edge => e.kind === 'edge' && e.state === state)
    .map((e) => e.weight)
    .sort();
const captionKey = (step: Step) => ('key' in step.caption ? step.caption.key : undefined);
const lines = (steps: readonly Step[], line: string) =>
  steps.filter((step) => step.codeLine === line).length;

describe('Prim’s algorithm', () => {
  it('grows one tree from the start to the minimum total', () => {
    const { trace } = run(NETWORK, { type: 'prim', from: 'A' });
    expect(trace.result).toBe(13);
    expect(captionKey(last(trace.steps))).toBe('mst.done');
    expect(lines(trace.steps, 'prim-take')).toBe(5);
    expect(edgesIn(last(trace.steps).scene, 'found')).toEqual(['1', '2', '2', '3', '5']);
  });

  it('throws away an edge whose ends are both in the tree', () => {
    const { trace } = run(NETWORK, { type: 'prim', from: 'A' });
    expect(lines(trace.steps, 'prim-skip')).toBe(1);
    const skip = trace.steps.find((step) => step.codeLine === 'prim-skip')!;
    expect(skip.caption).toMatchObject({ params: { edge: 'A–B', weight: 4 } });
    expect(edgesIn(last(trace.steps).scene, 'dimmed')).toEqual(['4']);
  });

  it('keeps the edges on offer cheapest first', () => {
    const { trace } = run(NETWORK, { type: 'prim', from: 'A' });
    expect(row(trace.steps[0]!.scene, MST.offer)).toEqual(['A–C', 'A–B']);
    const afterC = trace.steps.find((step) => step.codeLine === 'prim-offer')!;
    expect(row(afterC.scene, MST.offer)).toEqual(['B–C', 'A–B', 'C–D', 'C–E']);
  });

  it('finds the same total from any start', () => {
    for (const from of ['B', 'D', 'F']) {
      expect(run(NETWORK, { type: 'prim', from }).trace.result).toBe(13);
    }
  });

  it('says so when the graph is in pieces', () => {
    const { trace } = run(PIECES, { type: 'prim', from: 'A' });
    expect(captionKey(last(trace.steps))).toBe('mst.prim.pieces');
    expect(last(trace.steps).caption).toMatchObject({ params: { list: 'D, E, F' } });
  });
});

describe('Kruskal’s algorithm', () => {
  it('takes edges cheapest first to the same minimum total', () => {
    const { trace } = run(NETWORK, { type: 'kruskal' });
    expect(trace.result).toBe(13);
    expect(row(trace.steps[0]!.scene, MST.sorted)).toEqual([
      'B–C',
      'A–C',
      'D–E',
      'E–F',
      'A–B',
      'B–D',
      'D–F',
      'C–D',
      'C–E',
    ]);
    expect(captionKey(last(trace.steps))).toBe('mst.done');
  });

  it('skips an edge whose ends are already in one group, and stops at V − 1 edges', () => {
    const { trace } = run(NETWORK, { type: 'kruskal' });
    expect(lines(trace.steps, 'kru-take')).toBe(5);
    expect(lines(trace.steps, 'kru-skip')).toBe(1);
    const skip = trace.steps.find((step) => step.codeLine === 'kru-skip')!;
    expect(skip.caption).toMatchObject({ params: { edge: 'A–B', groupA: 'B' } });
  });

  it('merges groups, the smaller joining the larger', () => {
    const { trace } = run(NETWORK, { type: 'kruskal' });
    const groups = (step: Step) =>
      cells(step.scene)
        .filter((cell) => cell.id.startsWith('group-'))
        .map((cell) => cell.value)
        .join('');
    expect(groups(trace.steps[0]!)).toBe('ABCDEF');
    const takes = trace.steps.filter((step) => step.codeLine === 'kru-take');
    // B–C: tie, so C joins B. A–C: A (size 1) joins B (size 2).
    expect(groups(takes[0]!)).toBe('ABBDEF');
    expect(groups(takes[1]!)).toBe('BBBDEF');
    expect(groups(last(trace.steps))).toBe('BBBBBB');
  });

  it('ends with a spanning forest when the graph is in pieces', () => {
    const { trace } = run(PIECES, { type: 'kruskal' });
    expect(captionKey(last(trace.steps))).toBe('mst.kruskal.pieces');
    expect(last(trace.steps).caption).toMatchObject({ params: { groups: 2, total: 8 } });
  });
});

describe('graphs with no minimum spanning tree to find', () => {
  it('refuses directed, unweighted and empty graphs', () => {
    const directed = createGraph({
      nodes: PLACES,
      edges: ['A-B:1'],
      weighted: true,
      directed: true,
    });
    const unweighted = createGraph({ nodes: PLACES, edges: ['A-B'] });
    expect(run(directed, { type: 'kruskal' }).trace.error?.code).toBe('mst.directed');
    expect(run(unweighted, { type: 'prim', from: 'A' }).trace.error?.code).toBe('mst.unweighted');
    expect(run(createGraph({ weighted: true }), { type: 'kruskal' }).trace.error?.code).toBe(
      'graph.empty',
    );
    expect(run(NETWORK, { type: 'prim', from: 'Z' }).trace.error?.code).toBe('graph.missing');
  });

  it('handles a single vertex', () => {
    const one = createGraph({ nodes: { A: [0.5, 0.5] }, weighted: true });
    expect(run(one, { type: 'prim', from: 'A' }).trace.result).toBe(0);
    expect(run(one, { type: 'kruskal' }).trace.result).toBe(0);
  });
});
