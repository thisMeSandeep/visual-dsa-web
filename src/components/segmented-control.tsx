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
  /** Frosted glass, for controls laid over the pastel meadow (Settings). */
  frosted?: boolean;
};

/**
 * One choice out of a few, side by side. A radio group: arrow keys move between options. A raised
 * pill slides to the chosen one; until the page is interactive, the chosen option has its own fill.
 */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
  wrap = false,
  className = '',
  frosted = false,
}: SegmentedControlProps<T>) {
  const groupRef = useSlideIndicator<HTMLDivElement>('[aria-checked="true"]', value);
  const chosenFill = frosted ? 'bg-primary-soft' : 'border-hairline border-line bg-surface-raised';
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
      className={`group/slide relative flex gap-1 rounded-lg p-1 ${frosted ? 'frost border-hairline border-line' : 'bg-surface'} ${wrap ? 'flex-wrap' : ''} ${className}`}
    >
      <span
        aria-hidden
        className={`slide-indicator invisible rounded-md group-data-ready/slide:visible group-data-still/slide:transition-none ${chosenFill}`}
      />
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={String(option.value)}
          className={`pressable tint relative flex min-h-touch items-center justify-center gap-2 rounded-md px-3 text-body-sm font-medium text-ink-2 aria-checked:text-primary ${frosted ? 'aria-checked:bg-primary-soft' : 'aria-checked:bg-surface-raised'} group-data-ready/slide:aria-checked:bg-transparent ${wrap ? 'flex-auto' : 'flex-1'}`}
        >
          {option.icon ? <Icon name={option.icon} size="xs" /> : null}
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
