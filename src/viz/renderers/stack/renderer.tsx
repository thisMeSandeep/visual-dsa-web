'use client';

import { useVizSizes } from '@/theme/use-viz-sizes';

import { VizCanvas } from '../../canvas/viz-canvas';
import type { RendererProps } from '../types';
import { layoutStack } from './layout';

/** Draws stack scenes: items in a U-shaped container with a "top" pointer. */
export function StackRenderer({ scene, speed, label, onZoomChange }: RendererProps) {
  const sizes = useVizSizes();
  const layout = sizes ? layoutStack(scene, sizes) : { drawables: [], width: 0, height: 0 };
  return (
    <VizCanvas
      drawables={layout.drawables}
      contentWidth={layout.width}
      contentHeight={layout.height}
      label={label}
      onZoomChange={onZoomChange}
      {...(speed === undefined ? {} : { speed })}
    />
  );
}
