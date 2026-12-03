'use client';

import type { ComponentType } from 'react';

import type { Scene } from '@/engine/core/types';
import type { VizSizes } from '@/theme';
import { useVizSizes } from '@/theme/use-viz-sizes';

import type { Drawable } from '../canvas/types';
import { VizCanvas } from '../canvas/viz-canvas';
import type { RendererProps } from './types';

/** What a renderer's layout returns: the drawables and their natural size. */
export type DrawableLayout = { drawables: readonly Drawable[]; width: number; height: number };

const EMPTY: DrawableLayout = { drawables: [], width: 0, height: 0 };

/**
 * A renderer made from a layout: the scene is laid out with the theme's sizes and drawn on the
 * canvas. Every renderer is this; what differs is the layout (docs/tech-stack.md §6.1).
 */
export function layoutRenderer(
  name: string,
  layout: (scene: Scene, sizes: VizSizes) => DrawableLayout | undefined,
): ComponentType<RendererProps> {
  function LayoutRenderer({ scene, speed, label, onZoomChange, onPress }: RendererProps) {
    const sizes = useVizSizes();
    const laidOut = (sizes && layout(scene, sizes)) ?? EMPTY;
    return (
      <VizCanvas
        drawables={laidOut.drawables}
        contentWidth={laidOut.width}
        contentHeight={laidOut.height}
        label={label}
        onZoomChange={onZoomChange}
        onPress={onPress}
        {...(speed === undefined ? {} : { speed })}
      />
    );
  }
  LayoutRenderer.displayName = name;
  return LayoutRenderer;
}
