import type { Scene } from '@/engine/core/types';

import type { CanvasPress } from '../canvas/types';

/** What every renderer receives: one step's scene. It fills the space its parent gives it. */
export type RendererProps = {
  scene: Scene;
  /** Playback speed; animations get faster with it. */
  speed?: number;
  /** Screen-reader summary of the step (Step.a11y). */
  label: string;
  /** Called when the learner zooms in past the fit, and back (F-303). */
  onZoomChange?: ((zoomed: boolean) => void) | undefined;
  /** Makes the canvas pressable (the graph editor): clicks, taps and long-presses on it. */
  onPress?: ((press: CanvasPress) => void) | undefined;
};
