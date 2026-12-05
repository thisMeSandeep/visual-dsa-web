import type { Scene, SceneElement } from '../../core/types';
import { ARRAY_ROW } from './to-scene';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

/**
 * Screen-reader summary of a heap scene (F-1105), e.g. "Min-heap of 6 items. Array: 1, 3, 2, 7,
 * 4, 5. Root 1, the smallest. Comparing 3 and 7."
 */
export function describeHeap(scene: Scene): string {
  const meta = scene.meta ?? {};
  const name = meta.heap === 'max' ? 'Max-heap' : 'Min-heap';
  const count = Number(meta.size ?? 0);
  const top =
    meta.top === undefined
      ? ''
      : ` Root ${meta.top}, the ${meta.heap === 'max' ? 'largest' : 'smallest'}.`;
  const parts = [
    count === 0
      ? `Empty ${name.toLowerCase()}.`
      : `${name} of ${count} ${count === 1 ? 'item' : 'items'}. Array: ${meta.values}.${top}`,
  ];
  // Heap sort: the heap is the front of the array, the sorted part the back.
  if (meta.sorted !== undefined && Number(meta.sorted) > 0) {
    const inHeap = Number(meta.heapSize ?? 0);
    parts.push(
      inHeap === 0
        ? 'Every item is sorted.'
        : `The first ${inHeap} ${inHeap === 1 ? 'is' : 'are'} the heap; the last ${meta.sorted} ${
            Number(meta.sorted) === 1 ? 'is' : 'are'
          } sorted.`,
    );
  }
  const cells = scene.elements.filter(
    (e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === ARRAY_ROW,
  );
  const active = cells.filter((cell) => cell.state === 'active' || cell.state === 'swapping');
  if (active.length === 2) parts.push(`Comparing ${active[0]!.value} and ${active[1]!.value}.`);
  else if (active.length === 1) parts.push(`At ${active[0]!.value}.`);
  const found = cells.find((cell) => cell.state === 'found');
  if (found) parts.push(`${found.value} is at the top.`);
  if (meta.container === 'error') parts.push('Error.');
  return parts.join(' ');
}
