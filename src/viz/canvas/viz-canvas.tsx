'use client';

import { animate, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';

import { IconButton } from '@/components/icon-button';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import type { VizSizes } from '@/theme';
import { useVizSizes } from '@/theme/use-viz-sizes';

import { DrawableView } from './drawables';
import { fitContent } from './fit';
import { canvasTimings } from './timing';
import { MOVE_EASE, seconds, TransformGroup } from './tween';
import type { Drawable } from './types';
import { useElementSize, useFontsReady, type ElementSize } from './use-canvas-ready';
import { useCanvasZoom } from './use-canvas-zoom';
import { usePresence } from './use-presence';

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
  size,
  sizes,
}: VizCanvasProps & { size: ElementSize; sizes: VizSizes }) {
  const svg = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();
  const timings = canvasTimings(speed, reducedMotion);
  const present = usePresence(drawables, timings.exit);
  const content = { width: contentWidth, height: contentHeight };
  const fit = fitContent(size, content);
  const contentKey = `${contentWidth}×${contentHeight}`;
  const scale = useFitValue(fit.scale, contentKey, timings.move);
  const offsetX = useFitValue(fit.offsetX, contentKey, timings.move);
  const offsetY = useFitValue(fit.offsetY, contentKey, timings.move);
  const zoom = useCanvasZoom({
    target: svg,
    viewport: size,
    content,
    fit: { scale, offsetX, offsetY },
    reducedMotion,
    moveMs: timings.move,
    onZoomChange,
  });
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
        className={`block size-full touch-none select-none ${zoom.zoomed ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <TransformGroup transform={transform}>
          {present.map(({ item, exiting }) => (
            <DrawableView key={item.id} drawable={item} exiting={exiting} context={context} />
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
