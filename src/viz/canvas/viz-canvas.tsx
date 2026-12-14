'use client';

import { animate, useMotionValue, useTransform } from 'motion/react';
import {
  useEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import { IconButton } from '@/components/icon-button';
import { config } from '@/config';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import type { VizSizes } from '@/theme';
import { useVizSizes } from '@/theme/use-viz-sizes';

import { DrawableView } from './drawables';
import { fitContent } from './fit';
import { hitTest } from './hit-test';
import { boxesById, lineStart } from './line-start';
import { canvasTimings } from './timing';
import { MOVE_EASE, seconds, TransformGroup } from './tween';
import type { CanvasPress, Drawable, PressKind } from './types';
import { useElementSize, useFontsReady, type ElementSize } from './use-canvas-ready';
import { useCanvasZoom } from './use-canvas-zoom';
import { usePresence } from './use-presence';
import { screenToDrawing } from './zoom';

export type VizCanvasProps = {
  /** The current step, laid out. Ids must be stable across steps. */
  drawables: readonly Drawable[];
  /** Natural size of the drawing; scaled down (never up) to fit the canvas, and centred. */
  contentWidth: number;
  contentHeight: number;
  /** Playback speed; animations get faster with it. */
  speed?: number;
  /** Screen-reader summary of the step (Step.a11y). */
  label: string;
  /** Called when the learner zooms in past the fit, and back (F-303). */
  onZoomChange?: ((zoomed: boolean) => void) | undefined;
  /**
   * Makes the drawing pressable (the graph editor): a click or tap is a 'tap'; a right-click or
   * a finger held still is a 'long' press. Each says which drawable it landed on. Double-click
   * zoom is off then; wheel, pinch and keys still zoom.
   */
  onPress?: ((press: CanvasPress) => void) | undefined;
};

/**
 * One step's drawing, animated from the previous step: matching ids move and restyle, new ids
 * fade and grow in, missing ids fade out. Pan and zoom on top. Fills its parent.
 */
export function VizCanvas(props: VizCanvasProps) {
  const ref = useRef<HTMLDivElement>(null);
  const size = useElementSize(ref);
  const sizes = useVizSizes();
  const fontsReady = useFontsReady();
  return (
    <div ref={ref} className="relative size-full">
      {size && sizes && fontsReady ? (
        <Canvas {...props} size={size} sizes={sizes} />
      ) : (
        // Until it can draw, the image is still there and still named.
        <svg role="img" aria-label={props.label} className="block size-full" />
      )}
    </div>
  );
}

/**
 * One number of the fit. When the drawing changes size between steps it animates with the
 * elements, so a drawing that grows zooms out smoothly. When only the canvas changes size (the
 * window, or the code panel opening) it follows at once: the resize is already animated, and
 * restarting a tween every frame would trail behind it.
 */
function useFitValue(target: number, contentKey: string, moveMs: number) {
  const value = useMotionValue(target);
  const lastKey = useRef(contentKey);
  useEffect(() => {
    const contentChanged = lastKey.current !== contentKey;
    lastKey.current = contentKey;
    if (!contentChanged || moveMs <= 0) {
      value.jump(target);
      return;
    }
    const controls = animate(value, target, { duration: seconds(moveMs), ease: [...MOVE_EASE] });
    return () => controls.stop();
  }, [target, contentKey, moveMs, value]);
  return value;
}

/** Mounted once the canvas is measured, so the first fit doesn't animate in from 0. */
function Canvas({
  drawables,
  contentWidth,
  contentHeight,
  speed = 1,
  label,
  onZoomChange,
  onPress,
  size,
  sizes,
}: VizCanvasProps & { size: ElementSize; sizes: VizSizes }) {
  const svg = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();
  const timings = canvasTimings(speed, reducedMotion);
  const { present, previous } = usePresence(drawables, timings.exit);
  const before = boxesById(previous);
  const now = boxesById(drawables);
  const content = { width: contentWidth, height: contentHeight };
  const fit = fitContent(size, content);
  const contentKey = `${contentWidth}×${contentHeight}`;
  const scale = useFitValue(fit.scale, contentKey, timings.move);
  const offsetX = useFitValue(fit.offsetX, contentKey, timings.move);
  const offsetY = useFitValue(fit.offsetY, contentKey, timings.move);
  // Read when a press lands, so it's tested against what's on screen now.
  const latest = useRef({ drawables, onPress });
  useEffect(() => {
    latest.current = { drawables, onPress };
  });
  // A held finger reports a long press; its lift then isn't also a tap.
  const hold = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number }>(undefined);
  const heldDone = useRef(false);
  useEffect(() => () => clearTimeout(hold.current?.timer), []);

  const zoom = useCanvasZoom({
    target: svg,
    viewport: size,
    content,
    fit: { scale, offsetX, offsetY },
    reducedMotion,
    moveMs: timings.move,
    onZoomChange,
    onTap: onPress
      ? (x, y, touch) => {
          if (heldDone.current) {
            heldDone.current = false;
            return;
          }
          press('tap', x, y, touch);
        }
      : undefined,
  });

  /** Reports a press at a point inside the canvas, with the drawable under it. */
  function press(kind: PressKind, x: number, y: number, touch: boolean) {
    const report = latest.current.onPress;
    if (!report) return;
    const point = screenToDrawing(x, y, {
      panX: zoom.panX.get(),
      panY: zoom.panY.get(),
      zoom: zoom.zoom.get(),
      offsetX: offsetX.get(),
      offsetY: offsetY.get(),
      scale: scale.get(),
    });
    const slop = config.motion.touch.hitSlop[touch ? 'touch' : 'mouse'];
    const target = hitTest(
      latest.current.drawables,
      point,
      slop / Math.max(point.pixelsPerUnit, Number.EPSILON),
    );
    report({ kind, x: point.x, y: point.y, ...(target === undefined ? {} : { target }) });
  }
  const local = (event: { clientX: number; clientY: number }): [number, number] => {
    const rect = svg.current?.getBoundingClientRect();
    return rect ? [event.clientX - rect.left, event.clientY - rect.top] : [0, 0];
  };
  const endHold = () => {
    clearTimeout(hold.current?.timer);
    hold.current = undefined;
  };
  const pressHandlers = onPress
    ? {
        onPointerDown: (event: ReactPointerEvent) => {
          heldDone.current = false;
          if (event.pointerType !== 'touch' || !event.isPrimary) return;
          const [x, y] = local(event);
          endHold();
          hold.current = {
            x,
            y,
            timer: setTimeout(() => {
              hold.current = undefined;
              heldDone.current = true;
              press('long', x, y, true);
            }, config.motion.touch.longPressMs),
          };
        },
        onPointerMove: (event: ReactPointerEvent) => {
          if (!hold.current) return;
          const [x, y] = local(event);
          const moved = Math.hypot(x - hold.current.x, y - hold.current.y);
          if (moved > config.motion.touch.hitSlop.touch) endHold();
        },
        onPointerUp: endHold,
        onPointerCancel: endHold,
        // A right-click. Touch browsers send one on a long-press too: the timer has that.
        onContextMenu: (event: ReactMouseEvent) => {
          event.preventDefault();
          if (hold.current || heldDone.current) return;
          press('long', ...local(event), false);
        },
      }
    : {};
  // The learner's zoom and pan apply on top of the fit.
  const transform = useTransform(
    () =>
      `translate(${zoom.panX.get()} ${zoom.panY.get()}) scale(${zoom.zoom.get()}) ` +
      `translate(${offsetX.get()} ${offsetY.get()}) scale(${scale.get()})`,
  );
  const context = { sizes, timings };
  return (
    <>
      <svg
        ref={svg}
        role="img"
        aria-label={label}
        aria-roledescription="zoomable drawing"
        tabIndex={0}
        onKeyDown={zoom.onKeyDown}
        {...pressHandlers}
        className={`block size-full touch-none select-none ${
          zoom.zoomed ? 'cursor-grab active:cursor-grabbing' : onPress ? 'cursor-pointer' : ''
        }`}
      >
        <TransformGroup transform={transform}>
          {present.map(({ item, exiting }) => (
            <DrawableView
              key={item.id}
              drawable={item}
              exiting={exiting}
              context={context}
              {...(item.kind === 'line' ? { start: lineStart(item, before, now) } : {})}
            />
          ))}
        </TransformGroup>
      </svg>
      {/* Outside the image, so screen readers and the keyboard reach it. */}
      {zoom.zoomed ? (
        <IconButton
          icon="fit"
          label="Fit to screen"
          shortcut="0"
          variant="round"
          onClick={zoom.resetZoom}
          className="absolute right-3 bottom-3"
        />
      ) : null}
    </>
  );
}
