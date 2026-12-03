'use client';

import type { Scene } from '@/engine/core/types';

import { CanvasErrorBoundary } from './canvas/canvas-error-boundary';
import { RENDERERS } from './renderers/registry';

export type VisualizationProps = {
  scene: Scene;
  speed?: number;
  /** Screen-reader summary of the step (Step.a11y). */
  label: string;
  /** What the error fallback's Restart does. */
  onRestart?: () => void;
};

/** A step's scene, drawn by its renderer, inside an error boundary. Fills its parent. */
export function Visualization({ scene, speed, label, onRestart }: VisualizationProps) {
  const Renderer = RENDERERS[scene.renderer];
  return (
    <CanvasErrorBoundary {...(onRestart ? { onRestart } : {})}>
      <Renderer scene={scene} label={label} {...(speed === undefined ? {} : { speed })} />
    </CanvasErrorBoundary>
  );
}
