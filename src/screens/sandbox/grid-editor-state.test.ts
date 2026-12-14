import { describe, expect, it } from 'vitest';

import { createGrid } from '@/engine/algorithms/patterns';

import { cursorText, firstCell, moveCursor } from './grid-editor-state';

const maze = createGrid('maze', ['.S.#', '...G']);

describe('moveCursor', () => {
  it('moves one cell, and stops at the edges', () => {
    expect(moveCursor(maze, { row: 0, col: 1 }, 'ArrowDown')).toEqual({ row: 1, col: 1 });
    expect(moveCursor(maze, { row: 0, col: 1 }, 'ArrowLeft')).toEqual({ row: 0, col: 0 });
    expect(moveCursor(maze, { row: 0, col: 0 }, 'ArrowUp')).toEqual({ row: 0, col: 0 });
    expect(moveCursor(maze, { row: 1, col: 3 }, 'ArrowRight')).toEqual({ row: 1, col: 3 });
  });

  it('leaves every other key alone', () => {
    for (const key of ['a', ' ', 'Home', 'toString']) {
      expect(moveCursor(maze, { row: 0, col: 0 }, key)).toBeUndefined();
    }
  });
});

describe('the cursor', () => {
  it('starts on the start, or the first cell when there is none', () => {
    expect(firstCell(maze)).toEqual({ row: 0, col: 1 });
    expect(firstCell(createGrid('islands', ['#...']))).toEqual({ row: 0, col: 0 });
  });

  it('is read out with what the cell is, in the problem’s own words', () => {
    const at = (row: number, col: number) => cursorText(maze, { row, col });
    expect([at(0, 0), at(0, 1), at(0, 3), at(1, 3)]).toEqual([
      '(0, 0), open.',
      '(0, 1), the start.',
      '(0, 3), a wall.',
      '(1, 3), the goal.',
    ]);
    expect(cursorText(createGrid('islands', ['#...']), { row: 0, col: 0 })).toBe('(0, 0), water.');
  });
});
