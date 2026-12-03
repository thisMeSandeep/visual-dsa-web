/**
 * Pan and zoom on the canvas (F-303, docs/tech-stack.md §6.2). Zoom and pan are Motion values on
 * the drawing's transform, so nothing re-renders while the pointer moves; React hears only when
 * the drawing crosses in or out of "zoomed" (to show the fit button and pause swipe-to-step).
 *
 * - Wheel zooms at the pointer; at the fit, scrolling down passes through to the page.
 * - Trackpad pinch (ctrl + wheel) and two-finger touch pinch zoom about the fingers, and moving
 *   them pans. Below the fit the drawing gives a little, then springs back.
 * - Drag pans only while zoomed, so at the fit a swipe still belongs to whatever holds the canvas.
 *   Past an edge it gives a little, then springs back.
 * - Double-click or double-tap zooms in on that point, or back to the fit when zoomed.
 * - With the canvas focused: `+` and `-` zoom about the centre, `0` fits.
 */
import { useGesture } from '@use-gesture/react';
import { animate, useMotionValue, useMotionValueEvent, type MotionValue } from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';

import { config } from '@/config';

import { fitContent } from './fit';
import { MOVE_EASE, seconds } from './tween';
import { clamp, doubleTapTarget, dragBy, maxZoom, panRange, zoomAbout } from './zoom';

const zoomConfig = config.motion.canvasZoom;

type Size = { width: number; height: number };
type Spring = { duration: number; dampingRatio: number };

export type CanvasZoomOptions = {
  /** The element gestures attach to (the canvas's <svg>). */
  target: RefObject<SVGSVGElement | null>;
  viewport: Size;
  /** The drawing's natural size. */
  content: Size;
  /** The fit as it animates between steps. */
  fit: { scale: MotionValue<number>; offsetX: MotionValue<number>; offsetY: MotionValue<number> };
  reducedMotion: boolean;
  /** How long the drawing takes to move between steps. */
  moveMs: number;
  onZoomChange?: ((zoomed: boolean) => void) | undefined;
  /**
   * Taps (and clicks) go here, in canvas coordinates, instead of double-tap zoom: an editable
   * canvas keeps wheel, pinch and key zoom.
   */
  onTap?: ((x: number, y: number, touch: boolean) => void) | undefined;
};

export function useCanvasZoom({
  target,
  viewport,
  content,
  fit,
  reducedMotion,
  moveMs,
  onZoomChange,
  onTap,
}: CanvasZoomOptions) {
  const zoom = useMotionValue(1);
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const [zoomed, setZoomed] = useState(false);
  const lastTap = useRef<number | null>(null);
  /** Where the view is heading, so a second key press builds on the first, not on a half-way spring. */
  const goal = useRef({ z: 1, x: 0, y: 0 });
  const { maxScale, doubleTapZoom, minOvershoot, rubberBand, zoomedAbove, settle, snapBack } =
    zoomConfig;

  const maxZ = () => maxZoom(fit.scale.get(), maxScale);
  const rangesAt = (z: number) => ({
    x: panRange(z, viewport.width, content.width * fit.scale.get(), fit.offsetX.get()),
    y: panRange(z, viewport.height, content.height * fit.scale.get(), fit.offsetY.get()),
  });
  const spring = (value: MotionValue<number>, to: number, options: Spring) => {
    if (reducedMotion) {
      value.jump(to);
      return;
    }
    animate(value, to, {
      type: 'spring',
      visualDuration: seconds(options.duration),
      bounce: 1 - options.dampingRatio,
    });
  };
  /** Springs zoom and pan to a view, kept inside the limits. */
  const settleTo = (z: number, x: number, y: number, options: Spring) => {
    const next = clamp(z, [1, maxZ()]);
    const ranges = rangesAt(next);
    goal.current = { z: next, x: clamp(x, ranges.x), y: clamp(y, ranges.y) };
    spring(zoom, next, options);
    spring(panX, goal.current.x, options);
    spring(panY, goal.current.y, options);
  };
  const stop = () => {
    zoom.stop();
    panX.stop();
    panY.stop();
  };
  /** Screen (client) coordinates → coordinates inside the canvas. */
  const local = (clientX: number, clientY: number): [number, number] => {
    const rect = target.current?.getBoundingClientRect();
    return rect ? [clientX - rect.left, clientY - rect.top] : [clientX, clientY];
  };
  /** Zoom in on a point, or back to the fit when zoomed. */
  const toggleZoomAt = (x: number, y: number) => {
    const z = zoom.get();
    if (z > zoomedAbove) {
      settleTo(1, 0, 0, settle);
      return;
    }
    const next = doubleTapTarget(fit.scale.get(), doubleTapZoom, maxScale);
    settleTo(next, zoomAbout(panX.get(), z, next, x), zoomAbout(panY.get(), z, next, y), settle);
  };

  useGesture(
    {
      onPinch: ({ first, last, offset: [scale], origin: [ox, oy], memo, event }) => {
        event.preventDefault();
        if (first) stop();
        const [fx, fy] = local(ox, oy);
        const [px, py] = (memo as [number, number] | undefined) ?? [fx, fy];
        const z = zoom.get();
        const next = clamp(scale, [minOvershoot, maxZ()]);
        // Moving the fingers pans; spreading them zooms about the point between them.
        panX.set(zoomAbout(panX.get() + fx - px, z, next, fx));
        panY.set(zoomAbout(panY.get() + fy - py, z, next, fy));
        zoom.set(next);
        if (last) settleTo(zoom.get(), panX.get(), panY.get(), snapBack);
        return [fx, fy];
      },
      onWheel: ({ event, delta: [, dy] }) => {
        if (event.ctrlKey) return; // a trackpad pinch: onPinch has it
        const z = zoom.get();
        const next = clamp(z * Math.exp(-dy * zoomConfig.wheelZoom), [1, maxZ()]);
        if (next === z) return; // at a limit: let the page scroll
        event.preventDefault();
        stop();
        const [fx, fy] = local(event.clientX, event.clientY);
        const ranges = rangesAt(next);
        panX.set(clamp(zoomAbout(panX.get(), z, next, fx), ranges.x));
        panY.set(clamp(zoomAbout(panY.get(), z, next, fy), ranges.y));
        zoom.set(next);
        goal.current = { z: next, x: panX.get(), y: panY.get() };
      },
      onDrag: ({ tap, first, last, pinching, delta: [dx, dy], xy: [cx, cy], event }) => {
        if (tap && onTap) {
          onTap(...local(cx, cy), 'pointerType' in event && event.pointerType === 'touch');
          return;
        }
        if (tap) {
          const now = performance.now();
          if (lastTap.current !== null && now - lastTap.current < config.motion.touch.doubleTapMs) {
            lastTap.current = null;
            toggleZoomAt(...local(cx, cy));
          } else {
            lastTap.current = now;
          }
          return;
        }
        if (pinching || zoom.get() <= zoomedAbove) return;
        if (first) stop();
        const ranges = rangesAt(zoom.get());
        panX.set(dragBy(panX.get(), dx, ranges.x, rubberBand));
        panY.set(dragBy(panY.get(), dy, ranges.y, rubberBand));
        if (last) settleTo(zoom.get(), panX.get(), panY.get(), snapBack);
      },
    },
    {
      target,
      eventOptions: { passive: false },
      drag: { filterTaps: true },
      pinch: { from: () => [zoom.get(), 0] },
    },
  );

  // React hears only about crossing the threshold, never per frame.
  useMotionValueEvent(zoom, 'change', (z) => setZoomed(z > zoomedAbove));

  // Tell the container, and say "not zoomed" on the way out so it never stays paused.
  useEffect(() => {
    if (!onZoomChange) return;
    onZoomChange(zoomed);
    return () => onZoomChange(false);
  }, [zoomed, onZoomChange]);

  // When the drawing changes size between steps, a zoomed view slides back inside its new limits.
  const next = fitContent(viewport, content);
  useEffect(() => {
    const z = zoom.get();
    if (z <= zoomedAbove) return;
    const x = panRange(z, viewport.width, content.width * next.scale, next.offsetX);
    const y = panRange(z, viewport.height, content.height * next.scale, next.offsetY);
    const duration = reducedMotion ? 0 : seconds(moveMs);
    animate(panX, clamp(panX.get(), x), { duration, ease: [...MOVE_EASE] });
    animate(panY, clamp(panY.get(), y), { duration, ease: [...MOVE_EASE] });
    // Only a new fit should move the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next.scale, next.offsetX, next.offsetY]);

  const resetZoom = useCallback(() => {
    goal.current = { z: 1, x: 0, y: 0 };
    spring(zoom, 1, settle);
    spring(panX, 0, settle);
    spring(panY, 0, settle);
    // Springs read the values when called.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return; // browser zoom and shortcuts
    const { z, x, y } = goal.current;
    const step =
      event.key === '+' || event.key === '='
        ? zoomConfig.keyZoom
        : event.key === '-'
          ? 1 / zoomConfig.keyZoom
          : null;
    if (event.key === '0') {
      event.preventDefault();
      settleTo(1, 0, 0, settle);
    } else if (step) {
      event.preventDefault();
      const nextZoom = clamp(z * step, [1, maxZ()]);
      const [cx, cy] = [viewport.width / 2, viewport.height / 2];
      settleTo(nextZoom, zoomAbout(x, z, nextZoom, cx), zoomAbout(y, z, nextZoom, cy), settle);
    }
  };

  return { zoom, panX, panY, zoomed, resetZoom, onKeyDown };
}
