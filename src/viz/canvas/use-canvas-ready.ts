import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const fontsLoaded = () => document.fonts.status === 'loaded';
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
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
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
