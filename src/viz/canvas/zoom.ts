/**
 * Pan and zoom math for the canvas (F-303). Pure functions, so they're unit-tested without a
 * browser.
 *
 * The drawing is first fitted (scaled down to fit and centred, ./fit.ts), then the learner's
 * zoom and pan apply on top: screen = pan + zoom × fitted. So zoom 1 with pan 0 is the fit.
 */

export type Range = readonly [min: number, max: number];

/**
 * How far the drawing may pan along one axis at `zoom`. A drawing wider than the canvas may pan
 * until an edge reaches the canvas edge; one that fits is held in the middle (min = max).
 * `fitted` is the drawing's size at zoom 1 and `offset` where it starts.
 */
export function panRange(zoom: number, viewport: number, fitted: number, offset: number): Range {
  if (fitted * zoom <= viewport) {
    const centred = viewport / 2 - zoom * (offset + fitted / 2);
    return [centred, centred];
  }
  return [viewport - zoom * (offset + fitted), -zoom * offset];
}

export function clamp(value: number, [min, max]: Range): number {
  return Math.min(max, Math.max(min, value));
}

/** One step of a drag: the full delta inside the range, a fraction of it past an edge. */
export function dragBy(value: number, delta: number, range: Range, resistance: number): number {
  const [min, max] = range;
  const outward = (value <= min && delta < 0) || (value >= max && delta > 0);
  return value + (outward ? delta * resistance : delta);
}

/** The new pan that keeps the point under `focal` still while zoom changes from `zoom` to `next`. */
export function zoomAbout(pan: number, zoom: number, next: number, focal: number): number {
  return focal - (focal - pan) * (next / zoom);
}

/** The most zoom allowed: up to `maxScale` times natural size, and never below the fit. */
export function maxZoom(fitScale: number, maxScale: number): number {
  return fitScale > 0 ? Math.max(1, maxScale / fitScale) : 1;
}

/** How far a double-tap on a fitted drawing zooms: `doubleTapZoom`, or natural size if further. */
export function doubleTapTarget(fitScale: number, doubleTapZoom: number, maxScale: number): number {
  const natural = fitScale > 0 ? 1 / fitScale : 1;
  return Math.min(maxZoom(fitScale, maxScale), Math.max(doubleTapZoom, natural));
}

/** The fit and the learner's zoom and pan, as the canvas applies them (pan, zoom, offset, scale). */
export type ViewTransform = {
  panX: number;
  panY: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
  scale: number;
};

/**
 * A point inside the canvas (CSS pixels from its top left) in the drawing's own coordinates, and
 * how many screen pixels one drawing unit takes there.
 */
export function screenToDrawing(
  x: number,
  y: number,
  view: ViewTransform,
): { x: number; y: number; pixelsPerUnit: number } {
  return {
    x: ((x - view.panX) / view.zoom - view.offsetX) / view.scale,
    y: ((y - view.panY) / view.zoom - view.offsetY) / view.scale,
    pixelsPerUnit: view.zoom * view.scale,
  };
}
