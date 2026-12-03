'use client';

import { Icon } from '@/components/icon';
import { Tooltip } from '@/components/tooltip';
import type { Scene } from '@/engine/core/types';

import { STATE_LABELS, visibleStates } from './state-legend';
import { StateSwatch } from './state-swatch';

/**
 * The inline legend (F-306): only the states on the canvas now, each with its swatch. It opens
 * the full legend, so the legend is always one click away.
 */
export function InlineLegend({
  scene,
  onOpen,
  shortcut,
}: {
  scene: Scene;
  onOpen: () => void;
  shortcut?: string;
}) {
  const states = visibleStates(scene);
  const labels = states.map((state) => STATE_LABELS[state]);
  return (
    <Tooltip text="Legend" shortcut={shortcut}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={labels.length > 0 ? `Legend: ${labels.join(', ')}` : 'Legend'}
        // The pill is 32px tall; the ::after keeps the target 44px.
        className="pressable tint relative inline-flex h-8 shrink-0 items-center gap-3 rounded-full bg-surface px-3 after:absolute after:inset-x-0 after:-inset-y-1.5"
      >
        <Icon name="legend" size="xs" tone="muted" />
        {states.map((state) => (
          <span key={state} className="flex items-center gap-1.5 text-label text-ink-2">
            <StateSwatch state={state} />
            {STATE_LABELS[state]}
          </span>
        ))}
      </button>
    </Tooltip>
  );
}
