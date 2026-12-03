import { useDrag } from '@use-gesture/react';

import { config } from '@/config';

const { activateAfterPx, commitPx, flickVelocity } = config.player.swipe;
// eslint-disable-next-line @typescript-eslint/no-magic-numbers -- unit conversion: config is per second, use-gesture per ms
const flickPerMs = flickVelocity / 1000;

/**
 * Swipe the canvas left for the next step and right for the previous one (F-202). Touch only: a
 * mouse drag does nothing here. Off while the canvas is zoomed, when a drag pans instead.
 * Spread the returned bind onto the canvas's container.
 */
export function useSwipeSteps({
  enabled,
  onNext,
  onPrev,
}: {
  enabled: boolean;
  onNext: () => void;
  onPrev: () => void;
}) {
  return useDrag(
    ({ last, movement: [mx], velocity: [vx], direction: [dx], event, touches, cancel }) => {
      const touch = 'pointerType' in event && event.pointerType === 'touch';
      // Two fingers are a pinch, which the canvas zooms with.
      if (!touch || touches > 1) {
        cancel();
        return;
      }
      if (!last) return;
      const flick = vx >= flickPerMs;
      if (mx <= -commitPx || (flick && dx < 0)) onNext();
      else if (mx >= commitPx || (flick && dx > 0)) onPrev();
    },
    {
      enabled,
      axis: 'x',
      threshold: activateAfterPx,
      filterTaps: true,
      keys: false,
      // The canvas's own gestures keep their pointer capture (double-tap, pinch).
      pointer: { capture: false },
    },
  );
}
