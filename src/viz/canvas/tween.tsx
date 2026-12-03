import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  type MotionValue,
} from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';

import { config } from '@/config';

const { canvas } = config.motion;

/** Cubic-bezier control points from config.motion.canvas, as Motion takes them. */
export type Ease = readonly [number, number, number, number];
export const MOVE_EASE: Ease = canvas.moveEasing;
export const FADE_EASE: Ease = canvas.fadeEasing;

/** The same curves for CSS transitions (colour changes and the theme cross-fade). */
export const cssEase = (ease: Ease) => `cubic-bezier(${ease.join(', ')})`;

// eslint-disable-next-line @typescript-eslint/no-magic-numbers -- unit conversion: config is in ms, Motion takes seconds
export const seconds = (ms: number) => ms / 1000;

/**
 * A number that animates to `target` whenever it changes. Starts at `initial` (default: the
 * target), so an element can mount at opacity 0 and fade to 1. A duration of 0 jumps. Motion
 * writes each frame straight to the DOM: React renders once per step, never per frame.
 */
export function useTween(
  target: number,
  ms: number,
  ease: Ease,
  initial: number = target,
): MotionValue<number> {
  const value = useMotionValue(initial);
  useEffect(() => {
    if (ms <= 0) {
      value.jump(target);
      return;
    }
    const controls = animate(value, target, { duration: seconds(ms), ease: [...ease] });
    return () => controls.stop();
  }, [target, ms, ease, value]);
  return value;
}

/**
 * A vertical lift for elements that change place sideways along an arc: up when moving right,
 * down when moving left, so two swapping cells pass each other.
 */
export function useArcLift(x: number, enabled: boolean, height: number, ms: number) {
  const lift = useMotionValue(0);
  const lastX = useRef(x);
  useEffect(() => {
    const dx = x - lastX.current;
    lastX.current = x;
    if (!enabled || dx === 0 || ms <= 0) return;
    const controls = animate(lift, [0, dx > 0 ? -height : height, 0], {
      duration: seconds(ms),
      ease: [...MOVE_EASE],
    });
    return () => controls.stop();
  }, [x, enabled, height, ms, lift]);
  return lift;
}

/**
 * An SVG group moved by the `transform` attribute, written straight from a Motion value each
 * frame. The attribute's origin is always 0,0 in drawing units; a CSS transform through Motion's
 * `style` would get Motion's SVG defaults (transform-box: fill-box, origin 50% 50%) instead.
 */
export function TransformGroup({
  transform,
  opacity,
  children,
}: {
  transform: MotionValue<string>;
  opacity?: MotionValue<number>;
  children: ReactNode;
}) {
  const ref = useRef<SVGGElement>(null);
  useMotionValueEvent(transform, 'change', (value) =>
    ref.current?.setAttribute('transform', value),
  );
  return (
    <motion.g ref={ref} transform={transform.get()} style={opacity ? { opacity } : undefined}>
      {children}
    </motion.g>
  );
}
