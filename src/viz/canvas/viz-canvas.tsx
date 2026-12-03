'use client';

import { useTransform } from 'motion/react';
import { useRef } from 'react';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useVizSizes } from '@/theme/use-viz-sizes';
import type { VizSizes } from '@/theme';

import { DrawableView } from './drawables';
import { fitContent } from './fit';
import { canvasTimings } from './timing';
import { MOVE_EASE, TransformGroup, useTween } from './tween';
import type { Drawable } from './types';
import { useElementSize, useFontsReady, type ElementSize } from './use-canvas-ready';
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
};

/**
 * One step's drawing, animated from the previous step: matching ids move and restyle, new ids
 * fade and grow in, missing ids fade out. Fills its parent; the parent sets the size.
 */
export function VizCanvas(props: VizCanvasProps) {
  const ref = useRef<SVGSVGElement>(null);
  const size = useElementSize(ref);
  const sizes = useVizSizes();
  const fontsReady = useFontsReady();
  return (
    <svg ref={ref} role="img" aria-label={props.label} className="block size-full select-none">
      {size && sizes && fontsReady ? <Drawing {...props} size={size} sizes={sizes} /> : null}
    </svg>
  );
}

/** Mounted only once the canvas is measured, so the first fit doesn't animate in from 0. */
function Drawing({
  drawables,
  contentWidth,
  contentHeight,
  speed = 1,
  size,
  sizes,
}: VizCanvasProps & { size: ElementSize; sizes: VizSizes }) {
  const timings = canvasTimings(speed, useReducedMotion());
  const present = usePresence(drawables, timings.exit);
  const fit = fitContent(size, { width: contentWidth, height: contentHeight });
  // The fit animates like the elements, so a drawing that grows zooms out smoothly.
  const scale = useTween(fit.scale, timings.move, MOVE_EASE);
  const offsetX = useTween(fit.offsetX, timings.move, MOVE_EASE);
  const offsetY = useTween(fit.offsetY, timings.move, MOVE_EASE);
  const transform = useTransform(
    () => `translate(${offsetX.get()} ${offsetY.get()}) scale(${scale.get()})`,
  );
  const context = { sizes, timings };
  return (
    <TransformGroup transform={transform}>
      {present.map(({ item, exiting }) => (
        <DrawableView key={item.id} drawable={item} exiting={exiting} context={context} />
      ))}
    </TransformGroup>
  );
}
