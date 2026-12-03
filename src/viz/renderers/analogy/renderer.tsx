'use client';

import { useVizSizes } from '@/theme/use-viz-sizes';

import { layoutRenderer } from '../layout-renderer';
import type { RendererProps } from '../types';
import { layoutAnalogy } from './layout';

const AnalogyCanvas = layoutRenderer('AnalogyCanvas', layoutAnalogy);

/**
 * Hand-built real-world scenes (viz/scenes), such as the browser back button. A scene id with
 * no picture says so instead of drawing nothing; `validate:content` keeps that from shipping.
 */
export function AnalogyRenderer(props: RendererProps) {
  const sizes = useVizSizes();
  if (sizes && !layoutAnalogy(props.scene, sizes)) {
    return (
      <div
        role="img"
        aria-label={props.label}
        className="flex size-full items-center justify-center p-6 text-center text-body text-muted"
      >
        No picture for “{String(props.scene.meta?.sceneId)}” yet.
      </div>
    );
  }
  return <AnalogyCanvas {...props} />;
}
