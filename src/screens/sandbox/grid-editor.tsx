'use client';

/**
 * The grid editor (docs/patterns.md PT-14): click or tap a cell to make it a wall, the start or
 * the goal, or focus the grid and use the arrow keys and Space. Every change runs as the
 * structure's traced `paint` operation through the sandbox session, so Undo and Reset cover it
 * and a refused one says why.
 */
import { useState, type FocusEvent, type KeyboardEvent } from 'react';

import { SegmentedControl } from '@/components/segmented-control';
import { config } from '@/config';
import type { Cell, GridBrush, GridModel } from '@/engine/algorithms/patterns';
import type { Scene } from '@/engine/core/types';
import type { VizSizes } from '@/theme';
import type { CanvasPress } from '@/viz/canvas/types';
import { gridCellAt } from '@/viz/renderers/grid/layout';

import { cursorText, firstCell, gridSize, moveCursor } from './grid-editor-state';

const PAINT_KEYS: readonly string[] = config.shortcuts.gridPaint.keys;

const BRUSH_LABELS: Readonly<Record<GridBrush, string>> = {
  wall: 'Wall',
  start: 'Start',
  goal: 'Goal',
};

/**
 * Where the keyboard is. It's only `shown` to someone using the keyboard; a click moves it and
 * hides it. `said`: the last key moved it, so the cell it's on is what to read out.
 */
type Cursor = { cell: Cell; shown: boolean; said: boolean };

export type GridEditorOptions = {
  /** Undefined when the tool isn't a grid: the editor then does nothing. */
  model: GridModel | undefined;
  brushes: readonly GridBrush[];
  sizes: VizSizes | null;
  /** Runs the change on the structure. */
  paint: (input: Cell & { brush: GridBrush }) => void;
};

export function useGridEditor({ model, brushes, sizes, paint }: GridEditorOptions) {
  const [brush, setBrush] = useState<GridBrush>(brushes[0] ?? 'wall');
  const [cursor, setCursor] = useState<Cursor>();

  const press = (event: CanvasPress) => {
    const cell = model && sizes && gridCellAt(event, gridSize(model), sizes);
    if (!cell) return;
    setCursor({ cell, shown: false, said: false });
    paint({ ...cell, brush });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!model || event.metaKey || event.ctrlKey || event.altKey) return;
    // The canvas's own buttons (Fit to screen) keep their keys.
    if (event.target instanceof Element && event.target.closest('button')) return;
    const at = cursor?.cell ?? firstCell(model);
    const next = moveCursor(model, at, event.key);
    if (next) {
      event.preventDefault(); // or the page's shortcuts would step the trace
      // The first key only shows where the cursor is.
      setCursor({ cell: cursor?.shown ? next : at, shown: true, said: true });
    } else if (PAINT_KEYS.includes(event.key)) {
      event.preventDefault();
      setCursor({ cell: at, shown: true, said: false });
      paint({ ...at, brush });
    }
  };

  return {
    brush,
    setBrush,
    press,
    /** Forgets the cursor, when another grid takes this one's place. */
    reset: () => setCursor(undefined),
    /** The scene on screen, with the cursor on it. */
    withCursor: (scene: Scene): Scene =>
      cursor?.shown
        ? { ...scene, meta: { ...scene.meta, cursor: `${cursor.cell.row}-${cursor.cell.col}` } }
        : scene,
    /**
     * What to read out. While drawing from the keyboard, that's the cell the cursor moved to, or
     * the caption of what just changed, not the whole map after every key.
     */
    announcement: (caption: string, map: string) =>
      model && cursor?.said
        ? cursorText(model, cursor.cell)
        : cursor?.shown
          ? caption
          : `${caption} ${map}`,
    /** For the element around the canvas. `application` lets the arrow keys through to it. */
    frameProps: model
      ? {
          role: 'application',
          'aria-label': 'Grid editor. Arrow keys move, Space changes a cell.',
          onKeyDown,
          onFocus: (event: FocusEvent) => {
            if (!event.target.matches(':focus-visible')) return;
            setCursor({ cell: cursor?.cell ?? firstCell(model), shown: true, said: false });
          },
          onBlur: () =>
            setCursor((current) => current && { ...current, shown: false, said: false }),
        }
      : {},
  };
}

/** What a press on the grid puts in a cell. Nothing to pick when a grid only has walls. */
export function GridBrushes({
  brushes,
  value,
  onChange,
}: {
  brushes: readonly GridBrush[];
  value: GridBrush;
  onChange: (brush: GridBrush) => void;
}) {
  return (
    <SegmentedControl
      label="Draw"
      options={brushes.map((brush) => ({ value: brush, label: BRUSH_LABELS[brush] }))}
      value={value}
      onChange={onChange}
    />
  );
}
