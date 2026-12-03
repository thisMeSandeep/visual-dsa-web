/**
 * Builds binary-tree scenes from a nested spec, for layout tests and the dev tree screen (the
 * tree engines arrive with their topics). Node ids come from values (`node-8`), so a node keeps
 * its id when the tree changes shape and the canvas animates it to its new place.
 */
import type { ElementState, Scene, SceneElement } from '@/engine/core/types';

export type TreeSpec = {
  value: number | string;
  state?: ElementState;
  /** State of the edge from the parent to this node. */
  edge?: ElementState;
  left?: TreeSpec;
  right?: TreeSpec;
};

export const nodeId = (value: number | string) => `node-${value}`;
export const edgeId = (value: number | string) => `edge-${value}`;

export function binaryTreeScene(
  root: TreeSpec | undefined,
  pointers: readonly { label: string; at: number | string }[] = [],
): Scene {
  const elements: SceneElement[] = [];
  function add(spec: TreeSpec, parent: TreeSpec | undefined, index: number) {
    elements.push({
      kind: 'cell',
      id: nodeId(spec.value),
      value: String(spec.value),
      state: spec.state ?? 'default',
      slot: { type: 'tree-node', index, ...(parent ? { parent: nodeId(parent.value) } : {}) },
    });
    if (parent) {
      elements.push({
        kind: 'edge',
        id: edgeId(spec.value),
        from: nodeId(parent.value),
        to: nodeId(spec.value),
        directed: false,
        state: spec.edge ?? 'default',
      });
    }
    if (spec.left) add(spec.left, spec, 0);
    if (spec.right) add(spec.right, spec, 1);
  }
  if (root) add(root, undefined, 0);
  for (const pointer of pointers) {
    elements.push({
      kind: 'pointer',
      id: `pointer-${pointer.label}`,
      label: pointer.label,
      target: nodeId(pointer.at),
    });
  }
  return { renderer: 'tree', elements, meta: { kind: 'binary' } };
}
