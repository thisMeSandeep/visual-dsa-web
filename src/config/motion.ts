/**
 * Motion and touch behaviour driven from TypeScript. CSS-only motion (press feedback, panels,
 * dialogs) is timed in src/theme/tokens.css.
 */
export const motion = {
  /**
   * Tooltips on icon buttons: wait before showing; moving to a neighbour within skipMs is instant.
   * offsetPx: the gap between the button and its tooltip.
   */
  tooltip: { delayMs: 500, skipMs: 300, offsetPx: 6 },
  touch: {
    /**
     * Holding a finger still this long is a long-press (the graph editor's actions); a tap must
     * end sooner.
     */
    longPressMs: 400,
    /** Two taps (or clicks) this close together are a double-tap. */
    doubleTapMs: 300,
    /**
     * Extra reach around small canvas targets (an edge, a weight), in screen pixels: a finger
     * needs more than a mouse. A finger that moves further than `touch` cancels a long-press.
     */
    hitSlop: { touch: 12, mouse: 6 },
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
    /** Mouse wheel: zoom changes by e^(-deltaY × wheelZoom), so one notch (100) is about ×0.82. */
    wheelZoom: 0.002,
    /** The `+` and `-` keys zoom in or out by this factor, about the canvas centre. */
    keyZoom: 1.25,
  },
} as const;
