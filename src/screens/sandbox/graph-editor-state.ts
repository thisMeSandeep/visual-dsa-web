/**
 * What a press on the graph editor's canvas does (F-604). Pure, so it's unit-tested; the hook in
 * graph-editor.tsx runs the edit it returns.
 *
 * - Tap empty board: add a node there (or, with something selected, just clear the selection).
 * - Tap a node: select it. Tap a second node: join the two with an edge. Tap it again: clear.
 * - Tap or long-press an edge (or its weight): select it, for its weight and Delete.
 * - Long-press a node: select it, without joining it to anything already selected.
 * - After Move, the next tap is where the selected node goes.
 * - A tap off the board (on the rows a search draws under it) adds and moves nothing.
 */
import type { GraphModel, GraphOperation } from '@/engine/structures/graph';
import { edgeById, nodeById } from '@/engine/structures/graph';
import type { CanvasPress } from '@/viz/canvas/types';
import { weightId } from '@/viz/renderers/graph/layout';

export type Selection = { kind: 'node'; id: string } | { kind: 'edge'; id: string };

export type EditorState = {
  selection?: Selection;
  /** The next tap moves the selected node there. */
  moving: boolean;
};

export const IDLE: EditorState = { moving: false };

type BoardPoint = { x: number; y: number };

/** The node or edge a press landed on (an edge's weight label counts as the edge). */
export function pressedItem(model: GraphModel, target: string | undefined): Selection | undefined {
  if (target === undefined) return undefined;
  if (nodeById(model, target)) return { kind: 'node', id: target };
  const edge = model.edges.find((e) => e.id === target || weightId(e.id) === target);
  return edge ? { kind: 'edge', id: edge.id } : undefined;
}

/** Labels of an edge's two ends, as edits name them. */
export function edgeEnds(model: GraphModel, id: string): { from: string; to: string } | undefined {
  const edge = edgeById(model, id);
  const from = edge && nodeById(model, edge.from);
  const to = edge && nodeById(model, edge.to);
  return from && to ? { from: from.label, to: to.label } : undefined;
}

/**
 * What a press does. `board` is where it landed on the board (0 to 1 each way), or undefined
 * when it landed off the board.
 */
export function onPress(
  model: GraphModel,
  state: EditorState,
  press: CanvasPress,
  board: BoardPoint | undefined,
): { state: EditorState; edit?: GraphOperation } {
  const item = pressedItem(model, press.target);
  const selected = state.selection;
  const selectedNode = selected?.kind === 'node' ? nodeById(model, selected.id) : undefined;

  if (state.moving && selectedNode) {
    if (!board) return { state };
    return { state: IDLE, edit: { type: 'moveNode', node: selectedNode.label, ...board } };
  }
  if (press.kind === 'long')
    return { state: { moving: false, ...(item ? { selection: item } : {}) } };

  if (item?.kind === 'node') {
    if (selectedNode && selectedNode.id !== item.id) {
      const to = nodeById(model, item.id)!;
      return { state: IDLE, edit: { type: 'addEdge', from: selectedNode.label, to: to.label } };
    }
    return selectedNode?.id === item.id
      ? { state: IDLE }
      : { state: { moving: false, selection: item } };
  }
  if (item?.kind === 'edge') return { state: { moving: false, selection: item } };
  if (selected || !board) return { state: IDLE };
  return { state: IDLE, edit: { type: 'addNode', ...board } };
}
