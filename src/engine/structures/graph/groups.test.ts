import { describe, expect, it } from 'vitest';

import { createRng } from '../../core/rng';
import type { Scene, Step } from '../../core/types';
import { createGraph, traceGraph, type GraphModel } from './index';

const PLACES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.66, 0.08],
  E: [0.66, 0.92],
  F: [0.94, 0.5],
} as const;
const graphOf = (edges: readonly string[]) => createGraph({ nodes: PLACES, edges });
const count = (graph: GraphModel) => traceGraph(graph, { type: 'countGroups' }).trace;
const extra = (graph: GraphModel) => traceGraph(graph, { type: 'extraEdge' }).trace;
const row = (scene: Scene, label: string) =>
  scene.elements.flatMap((e) =>
    e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === label ? [e.value] : [],
  );
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine);

/** Random graphs, the same every run: each pair of the six joined one time in three, shuffled. */
const samples = Array.from({ length: 150 }, (_, seed) => {
  const rng = createRng(seed + 1);
  const names = Object.keys(PLACES);
  const edges = names.flatMap((a, i) =>
    names.slice(i + 1).flatMap((b) => (rng.int(1, 3) === 1 ? [`${a}-${b}`] : [])),
  );
  for (let i = edges.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [edges[i], edges[j]] = [edges[j]!, edges[i]!];
  }
  return edges;
});

describe('count groups', () => {
  it('finds as many as a depth-first search does, whatever the graph', () => {
    for (const edges of samples) {
      const graph = graphOf(edges);
      expect(count(graph).result).toBe(traceGraph(graph, { type: 'components' }).trace.result);
    }
  });

  it('takes one off only when an edge joins two groups', () => {
    const { steps } = count(graphOf(['A-B', 'C-D', 'B-D', 'A-D']));
    expect(steps.map((step) => step.vars?.groups)).toEqual(['6', '5', '4', '3', '3', '3', '3']);
    expect(lines(steps)).toEqual([
      'groups-start',
      'groups-join',
      'groups-join',
      'groups-join',
      'find-compress',
      'groups-same',
      'groups-done',
    ]);
    expect(row(steps[3]!.scene, 'parent')).toEqual(['A', 'A', 'A', 'C', 'E', 'F']);
    expect(row(steps[4]!.scene, 'parent')).toEqual(['A', 'A', 'A', 'A', 'E', 'F']);
  });

  it('writes the vertices under the parent row', () => {
    const { scene } = count(graphOf(['A-B'])).steps[0]!;
    expect(scene.meta).toMatchObject({
      rows: 'edges|parent',
      indexed: 'parent',
      indexLabels: 'A|B|C|D|E|F',
    });
  });

  it('refuses one-way edges and an empty graph', () => {
    const directed = createGraph({ nodes: PLACES, edges: ['A-B'], directed: true });
    expect(count(directed).error?.code).toBe('uf.directed');
    expect(extra(directed).error?.code).toBe('uf.directed');
    expect(count(createGraph()).error?.code).toBe('graph.empty');
  });
});

describe('find the extra edge', () => {
  it('stops at the first edge whose ends are joined already, and reads no further', () => {
    const { result, steps } = extra(graphOf(['A-B', 'B-D', 'D-A', 'E-F']));
    expect(result).toBe('A–D');
    expect(lines(steps).at(-1)).toBe('extra-found');
    expect(row(steps.at(-1)!.scene, 'parent')).toEqual(['A', 'A', 'C', 'A', 'E', 'F']);
  });

  it('is the first edge that leaves the number of groups as it was', () => {
    for (const edges of samples) {
      const first = edges.find(
        (_, i) =>
          count(graphOf(edges.slice(0, i + 1))).result === count(graphOf(edges.slice(0, i))).result,
      );
      expect(extra(graphOf(edges)).result).toBe(first?.replace('-', '–'));
    }
  });
});
