import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';

/**
 * Latched: once the page's fonts have loaded, later loads (a weight first used by a caption, say)
 * flip `document.fonts.status` back to "loading" for a moment, and the canvas must not unmount
 * and remount for that. Its text is mono, which is loaded by then.
 */
let fontsSettled = false;
const fontsLoaded = () => {
  if (!fontsSettled && document.fonts.status === 'loaded') fontsSettled = true;
  return fontsSettled;
};
const subscribeFonts = (onChange: () => void) => {
  let live = true;
  void document.fonts.ready.then(() => live && onChange());
  document.fonts.addEventListener('loadingdone', onChange);
  return () => {
    live = false;
    document.fonts.removeEventListener('loadingdone', onChange);
  };
};

/** True once the page's fonts have loaded, so text is measured and drawn in the real font. */
export function useFontsReady(): boolean {
  return useSyncExternalStore(subscribeFonts, fontsLoaded, () => false);
}

export type ElementSize = { width: number; height: number };

/** The element's size on screen, kept up to date; null until first measured. */
export function useElementSize(ref: RefObject<Element | null>): ElementSize | null {
  const [size, setSize] = useState<ElementSize | null>(null);
  // Measured before paint, so a canvas that mounts (a renderer change) draws in its first frame.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const { width, height } = element.getBoundingClientRect();
    if (width > 0 && height > 0) setSize({ width, height });
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize((before) =>
        before && before.width === width && before.height === height ? before : { width, height },
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
