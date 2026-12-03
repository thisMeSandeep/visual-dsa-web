'use client';

import type { ElementState } from '@/engine/core/types';
import { useVizSizes } from '@/theme/use-viz-sizes';

import { boxPaint } from './state-style';

/**
 * A small box painted exactly as the canvas paints `state` (fill, border weight, dashes, fading),
 * through the same `boxPaint`, so the legend and the drawing always agree. Decorative: the label
 * beside it says the state.
 */
export function StateSwatch({ state }: { state: ElementState }) {
  const sizes = useVizSizes();
  if (!sizes) return <span className="inline-block size-3.5" />;
  const { strokeWidth, opacity, style } = boxPaint(state, sizes);
  const { swatch, swatchRadius } = sizes;
  return (
    <svg
      aria-hidden
      width={swatch}
      height={swatch}
      viewBox={`0 0 ${swatch} ${swatch}`}
      className="shrink-0"
      style={{ opacity }}
    >
      <rect
        x={strokeWidth / 2}
        y={strokeWidth / 2}
        width={swatch - strokeWidth}
        height={swatch - strokeWidth}
        rx={swatchRadius}
        style={style}
      />
    </svg>
  );
}
