import { useSyncExternalStore } from 'react';

import { VIZ_SIZE_VARS, type VizSizes } from '.';

/** Turns `46px` or `0.4` into a number. Missing or unparsable values become 0. */
function toNumber(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** The sizes, read once from <html>'s computed style. They don't change with theme or accent. */
let cachedSizes: VizSizes | null = null;

function readVizSizes(): VizSizes | null {
  if (cachedSizes) return cachedSizes;
  const style = getComputedStyle(document.documentElement);
  const entries = Object.entries(VIZ_SIZE_VARS) as [keyof VizSizes, string][];
  const sizes = Object.fromEntries(
    entries.map(([key, name]) => [key, toNumber(style.getPropertyValue(name))]),
  ) as VizSizes;
  // Before the stylesheet has loaded every size reads 0; try again next time instead of caching.
  if (sizes.cellWidth === 0) return null;
  cachedSizes = sizes;
  return sizes;
}

const neverChanges = () => () => {};
const noSizesYet = () => null;

/**
 * Canvas sizes for the viz layer, from tokens.css. Pass them into the pure layout functions.
 * `null` during prerender and the hydration render (no stylesheet to read), then the sizes: a
 * canvas draws nothing until they arrive.
 */
export function useVizSizes(): VizSizes | null {
  return useSyncExternalStore(neverChanges, readVizSizes, noSizesYet);
}
