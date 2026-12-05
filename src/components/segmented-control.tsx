'use client';

import { RadioGroup } from 'radix-ui';

import { useSlideIndicator } from '@/hooks/use-slide-indicator';

import { Icon } from './icon';
import type { IconName } from './icons';

export type SegmentOption<T extends string | number> = {
  value: T;
  label: string;
  icon?: IconName;
};

export type SegmentedControlProps<T extends string | number> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Names the group for screen readers, e.g. "Theme". */
  label: string;
  /** Let options wrap onto more rows instead of sharing one (five languages on a phone). */
  wrap?: boolean;
  /** Layout within the parent only. */
  className?: string;
};

/**
 * One choice out of a few, side by side, as pills in a rounded track. A radio group: arrow keys
 * move between options. A raised pill slides to the chosen one; until the page is interactive, the chosen option has its own fill.
 */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
  wrap = false,
  className = '',
}: SegmentedControlProps<T>) {
  const groupRef = useSlideIndicator<HTMLDivElement>('[aria-checked="true"]', value);
  return (
    <RadioGroup.Root
      ref={groupRef}
      aria-label={label}
      value={String(value)}
      onValueChange={(next) => {
        const option = options.find((candidate) => String(candidate.value) === next);
        if (option) onChange(option.value);
      }}
      orientation="horizontal"
      className={`group/slide relative flex gap-1 bg-surface p-1 ${wrap ? 'flex-wrap rounded-track' : 'rounded-full'} ${className}`}
    >
      <span
        aria-hidden
        className="slide-indicator invisible rounded-full border-hairline border-line bg-surface-raised group-data-ready/slide:visible group-data-still/slide:transition-none"
      />
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={String(option.value)}
          className={`pressable tint relative flex min-h-touch items-center justify-center gap-2 rounded-full px-3 text-body-sm font-medium text-ink-2 aria-checked:text-primary aria-checked:bg-surface-raised group-data-ready/slide:aria-checked:bg-transparent ${wrap ? 'flex-auto' : 'flex-1'}`}
        >
          {option.icon ? <Icon name={option.icon} size="xs" /> : null}
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
