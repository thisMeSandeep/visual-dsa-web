'use client';

import { useTransform } from 'motion/react';
import { useRef } from 'react';

import { IconButton } from '@/components/icon-button';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import type { VizSizes } from '@/theme';
import { useVizSizes } from '@/theme/use-viz-sizes';

import { DrawableView } from './drawables';
import { fitContent } from './fit';
import { canvasTimings } from './timing';
import { MOVE_EASE, TransformGroup, useTween } from './tween';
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
      {size && sizes && fontsReady ? <Canvas {...props} size={size} sizes={sizes} /> : null}
    </div>
  );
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
  // The fit animates like the elements, so a drawing that grows zooms out smoothly.
  const scale = useTween(fit.scale, timings.move, MOVE_EASE);
  const offsetX = useTween(fit.offsetX, timings.move, MOVE_EASE);
  const offsetY = useTween(fit.offsetY, timings.move, MOVE_EASE);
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
