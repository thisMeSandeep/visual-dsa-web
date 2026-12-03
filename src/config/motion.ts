/**
 * Motion and touch behaviour. Press feedback is near-imperceptible because it happens tens of
 * times a day.
 */
export const motion = {
  press: {
    /** Buttons scale down slightly while pressed. Full-width rows highlight instead. */
    scale: 0.97,
    durationMs: 120,
    /** Strong ease-out, as cubic-bezier control points. */
    easing: [0.23, 1, 0.32, 1],
    /** With reduced motion on, press feedback is an opacity change instead of a scale. */
    reducedMotionOpacity: 0.7,
  },
  touch: {
    /**
     * Holding a finger still this long is a long-press (the graph editor's actions); a tap must
     * end sooner.
     */
    longPressMs: 400,
  },
  /**
   * Visualisation canvas: how elements move between two steps. Durations are at 1× playback
   * speed and divided by the current speed. No finger is involved, so these are timing curves,
   * not springs.
   */
  canvas: {
    /** Moving or resizing on screen (swap, shift, reposition). */
    moveMs: 400,
    moveEasing: [0.77, 0, 0.175, 1],
    /** Colour and state changes (comparing → sorted). */
    highlightMs: 150,
    /** Elements appearing and leaving. */
    enterMs: 200,
    exitMs: 200,
    /** Appearing elements grow from this scale; never from 0. */
    enterScale: 0.9,
    /** Strong ease-out for highlights, enter and exit. */
    fadeEasing: [0.23, 1, 0.32, 1],
    /** Reduced motion: no movement, only short cross-fades. */
    reducedMotionMs: 150,
  },
  /**
   * Pinch, pan and double-tap on the canvas (F-303). Zoom is relative to the fit (1 = the whole
   * drawing fits). A finger is involved, so the settles are springs.
   */
  canvasZoom: {
    /** Zooming in stops when the drawing is this many times its natural size. */
    maxScale: 3,
    /** Double-tapping a drawing that fits zooms in this far (or to natural size, if further). */
    doubleTapZoom: 2,
    /** A pinch may squeeze the drawing this far below fitting before it springs back. */
    minOvershoot: 0.85,
    /** Dragging past an edge moves the drawing this fraction of the finger's travel. */
    rubberBand: 0.3,
    /** Zoomed in above this: dragging pans, and the lesson's swipe-to-step pauses. */
    zoomedAbove: 1.01,
    /** Double-tap and the fit button: settle with no overshoot. */
    settle: { duration: 400, dampingRatio: 1 },
    /** Back inside the limits after a pinch or drag past them. */
    snapBack: { duration: 400, dampingRatio: 0.8 },
  },
  /**
   * Side panels (the lesson's chapter list): slide in from the edge with a strong ease-out, leave
   * a little faster; the scrim fades. Reduced motion: fades only.
   */
  panel: {
    enterMs: 250,
    exitMs: 200,
    easing: [0.23, 1, 0.32, 1],
  },
} as const;
