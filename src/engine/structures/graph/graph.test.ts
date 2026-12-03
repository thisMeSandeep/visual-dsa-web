import { describe, it, expect } from 'vitest';
import { config } from '@/config';

import {
  createGraph,
  edgeBetween,
  neighbours,
  nodeByLabel,
  traceGraph,
  type GraphModel,
  type GraphOperation,
} from './index';

const SQUARE = createGraph({
  nodes: { A: [0.2, 0.2], B: [0.8, 0.2], C: [0.8, 0.8], D: [0.2, 0.8] },
  edges: ['A-B', 'B-C', 'A-D'],
});

const run = (graph: GraphModel, operation: GraphOperation) => traceGraph(graph, operation);
const labels = (graph: GraphModel) => graph.nodes.map((node) => node.label);
const id = (graph: GraphModel, label: string) => nodeByLabel(graph, label)!.id;

describe('creating graphs', () => {
  it('reads nodes, edges and weights from a spec', () => {
    const graph = createGraph({
      nodes: { A: [0, 0], B: [1, 1] },
      edges: ['A-B:7'],
      weighted: true,
    });
    expect(graph.edges[0]).toMatchObject({ weight: 7 });
    expect(neighbours(SQUARE, id(SQUARE, 'A'))).toEqual([id(SQUARE, 'B'), id(SQUARE, 'D')]);
  });

  it('refuses bad specs', () => {
    expect(() => createGraph({ nodes: { A: [2, 0] } })).toThrow(RangeError);
    expect(() => createGraph({ nodes: { A: [0, 0] }, edges: ['A-Z'] })).toThrow(RangeError);
    expect(() => createGraph({ nodes: { A: [0, 0] }, edges: ['A-A'] })).toThrow(RangeError);
    expect(() => createGraph({ nodes: { A: [0, 0], B: [1, 1] }, edges: ['A-B', 'B-A'] })).toThrow(
      RangeError,
    );
    expect(() => createGraph({ nodes: { A: [0, 0], B: [1, 1] }, edges: ['A-B:-10'] })).toThrow(
      RangeError,
    );
    // A negative weight in range is fine (Dijkstra's lesson shows it going wrong on one).
    const negative = createGraph({ nodes: { A: [0, 0], B: [1, 1] }, edges: ['A-B:-3'] });
    expect(negative.edges[0]!.weight).toBe(-3);
  });

  it('allows both directions between two nodes only when directed', () => {
    const graph = createGraph({
      nodes: { A: [0, 0], B: [1, 1] },
      edges: ['A-B', 'B-A'],
      directed: true,
    });
    expect(graph.edges).toHaveLength(2);
  });
});

describe('graph edits', () => {
  it('adds a node where it was put, named with the next free letter', () => {
    const { model, trace } = run(SQUARE, { type: 'addNode', x: 0.5, y: 0.5 });
    expect(labels(model)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(nodeByLabel(model, 'E')).toMatchObject({ x: 0.5, y: 0.5 });
    expect(trace.result).toBe('E');
    expect(trace.steps).toHaveLength(1);
  });

  it('reuses a freed letter', () => {
    const fewer = run(SQUARE, { type: 'removeNode', node: 'B' }).model;
    expect(run(fewer, { type: 'addNode', x: 0.5, y: 0.5 }).trace.result).toBe('B');
  });

  it('refuses a node on top of another, or one too many', () => {
    const crowded = run(SQUARE, { type: 'addNode', x: 0.22, y: 0.21 });
    expect(crowded.trace.error?.code).toBe('graph.crowded');
    expect(crowded.model).toBe(SQUARE);
    let graph = createGraph();
    for (let i = 0; i < config.graph.maxNodes; i++) {
      graph = run(graph, { type: 'addNode', x: (i % 5) / 4, y: Math.floor(i / 5) }).model;
    }
    expect(run(graph, { type: 'addNode', x: 0.5, y: 0.5 }).trace.error?.code).toBe('graph.full');
  });

  it('connects two nodes once, never a node to itself', () => {
    const { model } = run(SQUARE, { type: 'addEdge', from: 'C', to: 'D' });
    expect(edgeBetween(model, id(model, 'D'), id(model, 'C'))).toBeDefined();
    expect(run(model, { type: 'addEdge', from: 'D', to: 'C' }).trace.error?.code).toBe(
      'graph.edge.exists',
    );
    expect(run(model, { type: 'addEdge', from: 'A', to: 'A' }).trace.error?.code).toBe(
      'graph.edge.self',
    );
    expect(run(model, { type: 'addEdge', from: 'A', to: 'Q' }).trace.error?.code).toBe(
      'graph.missing',
    );
  });

  it('removes a node with its edges, and an edge on its own', () => {
    const noA = run(SQUARE, { type: 'removeNode', node: 'A' }).model;
    expect(labels(noA)).toEqual(['B', 'C', 'D']);
    expect(noA.edges).toHaveLength(1);
    const noEdge = run(SQUARE, { type: 'removeEdge', from: 'B', to: 'A' }).model;
    expect(noEdge.edges).toHaveLength(2);
    expect(run(SQUARE, { type: 'removeEdge', from: 'A', to: 'C' }).trace.error?.code).toBe(
      'graph.edge.missing',
    );
  });

  it('moves a node, unless it would land on another', () => {
    const moved = run(SQUARE, { type: 'moveNode', node: 'A', x: 0.5, y: 0.5 }).model;
    expect(nodeByLabel(moved, 'A')).toMatchObject({ x: 0.5, y: 0.5 });
    expect(run(SQUARE, { type: 'moveNode', node: 'A', x: 0.8, y: 0.22 }).trace.error?.code).toBe(
      'graph.crowded',
    );
    // Moving a node to where it already is, or nearly, is fine.
    expect(
      run(SQUARE, { type: 'moveNode', node: 'A', x: 0.21, y: 0.2 }).trace.error,
    ).toBeUndefined();
  });

  it('sets weights inside the allowed range', () => {
    const weighted = run(SQUARE, { type: 'setWeighted', weighted: true }).model;
    const { model } = run(weighted, { type: 'setWeight', from: 'A', to: 'B', weight: 5 });
    expect(model.edges[0]!.weight).toBe(5);
    expect(
      run(weighted, { type: 'setWeight', from: 'A', to: 'B', weight: 100 }).trace.error?.code,
    ).toBe('graph.weight.bad');
    expect(
      run(weighted, { type: 'setWeight', from: 'A', to: 'B', weight: -10 }).trace.error?.code,
    ).toBe('graph.weight.bad');
  });

  it('keeps one edge per pair when a directed graph becomes undirected', () => {
    const directed = createGraph({
      nodes: { A: [0, 0], B: [1, 1] },
      edges: ['A-B', 'B-A'],
      directed: true,
    });
    const { model, trace } = run(directed, { type: 'setDirected', directed: false });
    expect(model.edges).toHaveLength(1);
    expect(trace.steps[0]!.caption).toMatchObject({
      key: 'graph.directed.off.merged',
      params: { merged: 1 },
    });
  });
});

describe('graph scenes', () => {
  it('places nodes on the board and marks edges directed and weighted', () => {
    const graph = createGraph({
      nodes: { A: [0.1, 0.9], B: [1, 0] },
      edges: ['A-B:3'],
      directed: true,
      weighted: true,
    });
    const scene = run(graph, { type: 'setWeighted', weighted: true }).trace.steps[0]!.scene;
    expect(scene.renderer).toBe('graph');
    expect(scene.elements[0]).toMatchObject({
      value: 'A',
      slot: { type: 'point', x: 0.1, y: 0.9 },
    });
    expect(scene.elements.find((e) => e.kind === 'edge')).toMatchObject({
      directed: true,
      weight: '3',
    });
  });

  it('describes the graph for screen readers', () => {
    const { trace } = run(SQUARE, { type: 'addEdge', from: 'C', to: 'D' });
    expect(trace.steps[0]!.a11y).toBe(
      'Undirected graph, 4 nodes: A, B, C, D. 4 edges: A–B, B–C, A–D, C–D.',
    );
    expect(run(createGraph(), { type: 'setDirected', directed: true }).trace.steps[0]!.a11y).toBe(
      'Directed graph with no nodes yet.',
    );
  });
});
