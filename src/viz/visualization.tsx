'use client';

import type { Scene } from '@/engine/core/types';

import { CanvasErrorBoundary } from './canvas/canvas-error-boundary';
import { RENDERERS } from './renderers/registry';
import type { RendererProps } from './renderers/types';

/** Throws inside the error boundary: a scene whose renderer doesn't exist yet. */
function MissingRenderer({ scene }: RendererProps): never {
  throw new Error(`No renderer for "${scene.renderer}" scenes`);
}

export type VisualizationProps = {
  scene: Scene;
  speed?: number;
  /** Screen-reader summary of the step (Step.a11y). */
  label: string;
  /** Called when the learner zooms in past the fit, and back (F-303). */
  onZoomChange?: ((zoomed: boolean) => void) | undefined;
  /** Makes the canvas pressable (the graph editor). */
  onPress?: RendererProps['onPress'];
  /** What the error fallback's Restart does. */
  onRestart?: () => void;
};

/** A step's scene, drawn by its renderer, inside an error boundary. Fills its parent. */
export function Visualization({
  scene,
  speed,
  label,
  onZoomChange,
  onPress,
  onRestart,
}: VisualizationProps) {
  const Renderer = RENDERERS[scene.renderer] ?? MissingRenderer;
  return (
    <CanvasErrorBoundary {...(onRestart ? { onRestart } : {})}>
      {/* Keyed by renderer, so a new kind of drawing starts at the fit (zoom resets). */}
      <Renderer
        key={scene.renderer}
        scene={scene}
        label={label}
        onZoomChange={onZoomChange}
        onPress={onPress}
        {...(speed === undefined ? {} : { speed })}
      />
    </CanvasErrorBoundary>
  );
}
