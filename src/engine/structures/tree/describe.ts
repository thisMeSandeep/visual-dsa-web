import type { Scene, SceneElement } from '../../core/types';
import { GHOST_ID, ROWS } from './to-scene';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

/**
 * Screen-reader summary of a tree scene (F-1105), e.g. "Binary search tree of 6 nodes, root 8,
 * height 2. In order: 1, 3, 6, 8, 10, 14. cur at 3. Visit order so far: 8, 3."
 */
export function describeTree(scene: Scene): string {
  const meta = scene.meta ?? {};
  const name =
    meta.tree === 'avl' ? 'AVL tree' : meta.tree === 'bst' ? 'Binary search tree' : 'Binary tree';
  const count = Number(meta.size ?? 0);
  const parts = [
    count === 0
      ? `Empty ${name.toLowerCase()}: root is null.`
      : `${name} of ${count} ${count === 1 ? 'node' : 'nodes'}, root ${meta.root}, ${
          meta.levels === undefined ? `height ${meta.height}` : `${meta.levels} levels tall`
        }. ${meta.tree === 'binary' ? 'Level by level' : 'In order'}: ${meta.values}.`,
  ];
  const cells = scene.elements.filter((e): e is Cell => e.kind === 'cell');
  const nodes = cells.filter((cell) => cell.slot.type === 'tree-node' && cell.id !== GHOST_ID);
  for (const element of scene.elements) {
    if (element.kind !== 'pointer') continue;
    const target = nodes.find((cell) => cell.id === element.target);
    if (target) parts.push(`${element.label} at ${target.value}.`);
  }
  const ghost = cells.find((cell) => cell.id === GHOST_ID);
  if (ghost) parts.push(`Where ${ghost.value} would go, there is no node.`);
  // AVL trees: name any node out of balance (its balance factor is its detail line).
  const tilted = nodes.filter(
    (cell) => meta.tree === 'avl' && (cell.detail === '+2' || cell.detail === '−2'),
  );
  if (tilted.length > 0) {
    parts.push(
      `Out of balance: ${tilted.map((cell) => `${cell.value} (${cell.detail})`).join(', ')}.`,
    );
  }
  // Recursive walks: what each call was given, and what each finished call returned.
  const given = nodes.filter((cell) => cell.detail !== undefined);
  if (meta.given && given.length > 0) {
    parts.push(
      `${meta.given}: ${given.map((cell) => `${cell.value} (${cell.detail})`).join(', ')}.`,
    );
  }
  const returned = scene.elements.flatMap((element) => {
    if (element.kind !== 'marker') return [];
    const node = nodes.find((cell) => cell.id === element.target);
    return node ? [`${node.value} → ${element.text}`] : [];
  });
  if (returned.length > 0) parts.push(`Returned: ${returned.join(', ')}.`);
  const found = nodes.find((cell) => cell.state === 'found');
  if (found) parts.push(`Found ${found.value}.`);
  for (const label of Object.values(ROWS)) {
    const row = cells.filter((cell) => cell.slot.type === 'row' && cell.slot.row === label);
    if (
      String(meta.rows ?? '')
        .split('|')
        .includes(label)
    ) {
      parts.push(
        row.length === 0
          ? `${label}: empty.`
          : `${label}: ${row.map((cell) => cell.value).join(', ')}.`,
      );
    }
  }
  if (meta.container === 'error') parts.push('Error.');
  return parts.join(' ');
}
