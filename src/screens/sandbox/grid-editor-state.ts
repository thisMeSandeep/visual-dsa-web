/**
 * The grid editor's rules (docs/patterns.md PT-14): where a key moves the cursor, and how the
 * cell it lands on is read out. Pure, so they're unit-tested; grid-editor.tsx holds the state.
 */
import { config } from '@/config';
import { cellNames, cellText, isOpen, sameCell } from '@/engine/algorithms/patterns';
import type { Cell, GridModel } from '@/engine/algorithms/patterns';

const STEPS: Readonly<Record<(typeof config.shortcuts.gridMove.keys)[number], Cell>> = {
  ArrowUp: { row: -1, col: 0 },
  ArrowRight: { row: 0, col: 1 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
};

export const gridSize = ({ open }: GridModel) => ({
  rows: open.length,
  cols: open[0]?.length ?? 0,
});

/** Where the cursor starts: on the start, if there is one, or the first cell. */
export const firstCell = (model: GridModel): Cell => model.starts[0] ?? { row: 0, col: 0 };

/**
 * Where an arrow key takes the cursor, or undefined for any other key. It stops at the edges:
 * wrapping round would hide that a grid has them, which is half the lesson.
 */
export function moveCursor(model: GridModel, from: Cell, key: string): Cell | undefined {
  if (!Object.hasOwn(STEPS, key)) return undefined;
  const step = STEPS[key as keyof typeof STEPS];
  const { rows, cols } = gridSize(model);
  const clamp = (value: number, size: number) => Math.min(Math.max(value, 0), size - 1);
  return { row: clamp(from.row + step.row, rows), col: clamp(from.col + step.col, cols) };
}

/** What a screen reader hears as the cursor lands on a cell: "(1, 2), a wall." */
export function cursorText(model: GridModel, cell: Cell): string {
  const names = cellNames(model.problem);
  const what = model.starts.some((start) => sameCell(start, cell))
    ? 'the start'
    : model.goal && sameCell(model.goal, cell)
      ? 'the goal'
      : isOpen(model.open, cell)
        ? names.open
        : names.blocked;
  return `${cellText(cell)}, ${what}.`;
}
