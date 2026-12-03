import type { RendererProps } from './types';

/** Stands in for renderers Phase 5 hasn't built yet. The lesson sweep fails while any is used. */
export function PlaceholderRenderer({ scene, label }: RendererProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className="flex size-full items-center justify-center p-6 text-center text-body text-muted"
    >
      The {scene.renderer} drawing arrives in a later step.
    </div>
  );
}
