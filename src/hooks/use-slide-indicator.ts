import { useLayoutEffect, useRef } from 'react';

/**
 * Measures the chosen item of a group (a segmented control, a tab list) and hands its box to the
 * group as --slide-x, --slide-y, --slide-w and --slide-h, which a `slide-indicator` child reads.
 * Marks the group `data-ready` once placed, so the static HTML can show the chosen item's own fill
 * until then, and `data-still` when the pill should jump rather than slide (first paint, resizes).
 *
 * `selector` finds the chosen item inside the group; `selected` is the chosen value, so the pill
 * moves when it changes.
 */
export function useSlideIndicator<T extends HTMLElement>(selector: string, selected: unknown) {
  const ref = useRef<T>(null);
  const placedOnce = useRef(false);

  useLayoutEffect(() => {
    const group = ref.current;
    if (!group) return;

    const place = (animate: boolean) => {
      const item = group.querySelector<HTMLElement>(selector);
      if (!item) {
        group.removeAttribute('data-ready');
        return;
      }
      group.toggleAttribute('data-still', !animate);
      group.style.setProperty('--slide-x', `${item.offsetLeft}px`);
      group.style.setProperty('--slide-y', `${item.offsetTop}px`);
      group.style.setProperty('--slide-w', `${item.offsetWidth}px`);
      group.style.setProperty('--slide-h', `${item.offsetHeight}px`);
      group.setAttribute('data-ready', '');
    };

    place(placedOnce.current);
    placedOnce.current = true;

    if (typeof ResizeObserver === 'undefined') return;
    // The observer reports once on connecting; skip that, or it would cancel the slide just begun.
    let connecting = true;
    const observer = new ResizeObserver(() => {
      if (connecting) {
        connecting = false;
        return;
      }
      place(false);
    });
    observer.observe(group);
    return () => observer.disconnect();
  }, [selector, selected]);

  return ref;
}
