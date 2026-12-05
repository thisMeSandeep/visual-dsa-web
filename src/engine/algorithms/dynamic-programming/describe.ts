import type { Scene, SceneElement } from '../../core/types';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

/**
 * Screen-reader summary of a table scene (F-1105), e.g. "Table of 2 rows and 6 columns, 4 of 12
 * cells filled. At ways, column 3: 3, from ways, column 1 and ways, column 2." A step that only reads
 * a cell (a memo hit) says "Reading ways, column 2."
 */
export function describeDp(scene: Scene): string {
  const meta = scene.meta ?? {};
  const rows = String(meta.rows ?? '').split('|');
  const columns = String(meta.columns ?? '').split('|');
  const cells = scene.elements.filter(
    (e): e is Cell => e.kind === 'cell' && e.slot.type === 'grid',
  );
  const name = (cell: Cell) =>
    cell.slot.type === 'grid'
      ? `${rows[cell.slot.row] ?? ''}, column ${columns[cell.slot.col] ?? ''}`
      : '';
  const parts = [
    `Table of ${rows.length} rows and ${columns.length} columns, ${meta.filled} of ${meta.size} cells filled.`,
  ];
  const current = cells.find((cell) => cell.state === 'active');
  const sources = cells.filter((cell) => cell.state === 'visited').map(name);
  if (!current && sources.length > 0) parts.push(`Reading ${sources.join(' and ')}.`);
  if (current) {
    parts.push(
      `At ${name(current)}: ${current.value || 'empty'}${
        sources.length > 0 ? `, from ${sources.join(' and ')}` : ''
      }.`,
    );
  }
  const found = cells.filter((cell) => cell.state === 'found');
  if (found.length > 0) parts.push(`Answer cells: ${found.map(name).join('; ')}.`);
  if (meta.answer !== undefined) parts.push(`The answer is ${meta.answer}.`);
  if (meta.container === 'error') parts.push('Error.');
  return parts.join(' ');
}
