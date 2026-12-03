import type { Scene, SceneElement } from '../../core/types';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const STATE_WORDS: Readonly<Partial<Record<Cell['state'], string>>> = {
  active: 'Current',
  new: 'New',
  visited: 'Visited',
  found: 'Found',
  error: 'Problem',
};

/**
 * Screen-reader summary of a graph scene (F-1105), e.g. "Undirected graph, 4 nodes: A, B, C, D.
 * 3 edges: A–B, B–C, A–D. Current: B. Visited: A. queue: C, D."
 */
export function describeGraph(scene: Scene): string {
  const meta = scene.meta ?? {};
  const cells = scene.elements.filter((e): e is Cell => e.kind === 'cell');
  const nodes = cells.filter((cell) => cell.slot.type === 'point');
  const kind = `${meta.weighted === 'yes' ? 'Weighted ' : ''}${meta.directed === 'yes' ? 'directed' : 'undirected'}`;
  const name = kind.charAt(0).toUpperCase() + kind.slice(1);
  if (nodes.length === 0) return `${name} graph with no nodes yet.`;
  const count = Number(meta.edges ?? 0);
  const named = (cell: Cell) => (cell.detail ? `${cell.value} (${cell.detail})` : cell.value);
  const parts = [
    `${name} graph, ${nodes.length} ${nodes.length === 1 ? 'node' : 'nodes'}: ${nodes.map(named).join(', ')}.`,
    count === 0 ? 'No edges.' : `${count} ${count === 1 ? 'edge' : 'edges'}: ${meta.list}.`,
  ];
  for (const [state, word] of Object.entries(STATE_WORDS)) {
    const inState = nodes.filter((cell) => cell.state === state);
    if (inState.length > 0) parts.push(`${word}: ${inState.map((cell) => cell.value).join(', ')}.`);
  }
  const rows = String(meta.rows ?? '')
    .split('|')
    .filter((row) => row.length > 0);
  for (const row of rows) {
    const inRow = cells.filter((cell) => cell.slot.type === 'row' && cell.slot.row === row);
    parts.push(`${row}: ${inRow.length === 0 ? 'empty' : inRow.map(named).join(', ')}.`);
  }
  // A table, row by row: "A: dist 0, via –." (column names when it has them).
  const columns = String(meta.columns ?? '').split('|');
  const inColumn = (value: string, index: number) =>
    meta.columns === undefined ? value : `${columns[index] ?? ''} ${value}`.trim();
  for (const row of String(meta.table ?? '')
    .split('|')
    .filter((label) => label.length > 0)) {
    const inRow = cells.filter((cell) => cell.slot.type === 'row' && cell.slot.row === row);
    parts.push(
      `${row}: ${inRow.length === 0 ? 'empty' : inRow.map((c, i) => inColumn(c.value, i)).join(', ')}.`,
    );
  }
  if (meta.container === 'error') parts.push('Error.');
  return parts.join(' ');
}
