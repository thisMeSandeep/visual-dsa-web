import { describe, it, expect } from 'vitest';
import { fitContent } from './fit';
import {
  clamp,
  doubleTapTarget,
  dragBy,
  maxZoom,
  panRange,
  screenToDrawing,
  zoomAbout,
} from './zoom';

describe('canvas zoom math', () => {
  // A 600 × 300 drawing fitted into a 300 × 300 canvas: scale 0.5, 300 × 150, offset (0, 75).
  const viewport = { width: 300, height: 300 };
  const fit = fitContent(viewport, { width: 600, height: 300 });
  const fittedWidth = 600 * fit.scale;
  const fittedHeight = 300 * fit.scale;

  it('holds a fitted drawing in place: at zoom 1 there is nowhere to pan', () => {
    expect(panRange(1, viewport.width, fittedWidth, fit.offsetX)).toEqual([0, 0]);
    expect(panRange(1, viewport.height, fittedHeight, fit.offsetY)).toEqual([0, 0]);
  });

  it('lets a zoomed drawing pan until its edges reach the canvas edges', () => {
    // Zoom 2: the drawing is 600 wide on a 300 canvas, so it pans 300.
    const [min, max] = panRange(2, viewport.width, fittedWidth, fit.offsetX);
    expect(max - min).toBe(300);
    expect(max + 2 * fit.offsetX).toBe(0); // left edge at the canvas's left edge
    expect(min + 2 * (fit.offsetX + fittedWidth)).toBe(viewport.width); // right edge at its right
  });

  it('keeps an axis that still fits centred', () => {
    // Zoom 1.5 makes the height 225, still under 300: it stays in the middle.
    const [min, max] = panRange(1.5, viewport.height, fittedHeight, fit.offsetY);
    expect(min).toBe(max);
    const top = min + 1.5 * fit.offsetY;
    expect(top + (1.5 * fittedHeight) / 2).toBe(viewport.height / 2);
  });

  it('keeps the point under the fingers still while zooming', () => {
    const pan = 10;
    const focal = 120;
    const contentPoint = (focal - pan) / 1.5; // under the fingers at zoom 1.5
    const next = zoomAbout(pan, 1.5, 3, focal);
    expect(next + 3 * contentPoint).toBeCloseTo(focal);
  });

  it('resists dragging past an edge, but not back towards it', () => {
    const range = [-100, 0] as const;
    expect(dragBy(-50, 10, range, 0.3)).toBe(-40);
    expect(dragBy(0, 10, range, 0.3)).toBe(3);
    expect(dragBy(5, -10, range, 0.3)).toBe(-5);
    expect(clamp(5, range)).toBe(0);
  });

  it('caps zoom at a multiple of natural size, and double-tap goes at least to natural size', () => {
    expect(maxZoom(0.5, 3)).toBe(6);
    expect(maxZoom(1, 3)).toBe(3);
    expect(maxZoom(0, 3)).toBe(1);
    expect(doubleTapTarget(1, 2, 3)).toBe(2);
    expect(doubleTapTarget(0.25, 2, 3)).toBe(4); // natural size is 4× the fit
    expect(doubleTapTarget(0.1, 2, 3)).toBe(10);
    expect(doubleTapTarget(1, 5, 3)).toBe(3);
  });
});

describe('screenToDrawing', () => {
  it('undoes the pan, zoom, fit offset and fit scale', () => {
    const view = { panX: 10, panY: 20, zoom: 2, offsetX: 5, offsetY: 0, scale: 0.5 };
    // Screen = pan + zoom × (offset + scale × drawing): drawing (30, 40) is at (50, 60).
    expect(screenToDrawing(50, 60, view)).toEqual({ x: 30, y: 40, pixelsPerUnit: 1 });
  });
});
