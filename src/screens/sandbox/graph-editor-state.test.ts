import { describe, it, expect } from 'vitest';
import { createGraph } from '@/engine/structures/graph';

import { edgeEnds, IDLE, onPress, pressedItem } from './graph-editor-state';

const GRAPH = createGraph({ nodes: { A: [0, 0], B: [1, 0], C: [0.5, 1] }, edges: ['A-B'] });
const AT = { x: 0.5, y: 0.5 };
const tap = (target?: string) => ({
  kind: 'tap' as const,
  x: 0,
  y: 0,
  ...(target ? { target } : {}),
});
const hold = (target?: string) => ({
  kind: 'long' as const,
  x: 0,
  y: 0,
  ...(target ? { target } : {}),
});

describe('graph editor presses', () => {
  it('adds a node on a tap on empty board', () => {
    expect(onPress(GRAPH, IDLE, tap(), AT)).toEqual({
      state: IDLE,
      edit: { type: 'addNode', x: 0.5, y: 0.5 },
    });
  });

  it('selects a node, then joins it to the next node tapped', () => {
    const first = onPress(GRAPH, IDLE, tap('node-0'), AT);
    expect(first).toEqual({ state: { moving: false, selection: { kind: 'node', id: 'node-0' } } });
    const second = onPress(GRAPH, first.state, tap('node-2'), AT);
    expect(second).toEqual({ state: IDLE, edit: { type: 'addEdge', from: 'A', to: 'C' } });
  });

  it('adds and moves nothing on a tap off the board', () => {
    expect(onPress(GRAPH, IDLE, tap(), undefined)).toEqual({ state: IDLE });
    const moving = { moving: true, selection: { kind: 'node' as const, id: 'node-0' } };
    expect(onPress(GRAPH, moving, tap(), undefined)).toEqual({ state: moving });
  });

  it('clears the selection on a second tap of the same node, or on empty board', () => {
    const selected = onPress(GRAPH, IDLE, tap('node-0'), AT).state;
    expect(onPress(GRAPH, selected, tap('node-0'), AT)).toEqual({ state: IDLE });
    expect(onPress(GRAPH, selected, tap(), AT)).toEqual({ state: IDLE });
  });

  it('selects an edge by its line or its weight', () => {
    expect(pressedItem(GRAPH, 'edge-0')).toEqual({ kind: 'edge', id: 'edge-0' });
    expect(pressedItem(GRAPH, 'edge-0-weight')).toEqual({ kind: 'edge', id: 'edge-0' });
    expect(pressedItem(GRAPH, 'graph-board')).toBeUndefined();
    expect(onPress(GRAPH, IDLE, tap('edge-0'), AT).state.selection).toEqual({
      kind: 'edge',
      id: 'edge-0',
    });
  });

  it('selects on a long-press without joining anything', () => {
    const selected = onPress(GRAPH, IDLE, tap('node-0'), AT).state;
    const held = onPress(GRAPH, selected, hold('node-1'), AT);
    expect(held).toEqual({ state: { moving: false, selection: { kind: 'node', id: 'node-1' } } });
    expect(onPress(GRAPH, selected, hold(), AT)).toEqual({ state: IDLE });
  });

  it('moves the selected node to the next tap after Move', () => {
    const moving = { moving: true, selection: { kind: 'node' as const, id: 'node-1' } };
    expect(onPress(GRAPH, moving, tap(), AT)).toEqual({
      state: IDLE,
      edit: { type: 'moveNode', node: 'B', x: 0.5, y: 0.5 },
    });
  });

  it('names an edge by its ends', () => {
    expect(edgeEnds(GRAPH, 'edge-0')).toEqual({ from: 'A', to: 'B' });
    expect(edgeEnds(GRAPH, 'nope')).toBeUndefined();
  });
});
