'use client';

import { RadioGroup } from 'radix-ui';

import { Icon } from '@/components/icon';
import { config, type AccentChoice } from '@/config';
import { accentVar } from '@/theme';

/** Each accent's name, shown as the row's detail and read by screen readers. */
export const ACCENT_LABELS: Record<AccentChoice, string> = {
  cobalt: 'Cobalt',
  violet: 'Violet',
  plum: 'Plum',
  ocean: 'Ocean',
  graphite: 'Graphite',
};

/**
 * One round swatch per accent, painted in that accent's colour for the theme on screen. The
 * chosen one has a check and a ring. A radio group: arrow keys move between swatches.
 */
export function AccentPicker({
  value,
  onChange,
}: {
  value: AccentChoice;
  onChange: (accent: AccentChoice) => void;
}) {
  return (
    <RadioGroup.Root
      aria-label="Accent"
      value={value}
      onValueChange={(next) => {
        const accent = config.settings.accents.find((candidate) => candidate === next);
        if (accent) onChange(accent);
      }}
      orientation="horizontal"
      className="flex flex-wrap gap-2"
    >
      {config.settings.accents.map((accent) => (
        <RadioGroup.Item
          key={accent}
          value={accent}
          aria-label={ACCENT_LABELS[accent]}
          className="group pressable flex size-11 items-center justify-center rounded-full border-2 border-transparent aria-checked:border-ink"
        >
          <span
            className="flex size-8 items-center justify-center rounded-full"
            style={{ backgroundColor: accentVar(accent), color: accentVar(accent, 'on-primary') }}
          >
            <span className="hidden group-aria-checked:flex">
              <Icon name="done" size="xs" />
            </span>
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
