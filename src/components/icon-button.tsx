import Link from 'next/link';
import type { ComponentPropsWithRef } from 'react';

import { Icon, type IconSize, type IconWeight } from './icon';
import type { IconName } from './icons';
import { Tooltip } from './tooltip';

const VARIANTS = {
  /** No background, 44: header actions (close, back, chapters, bookmark). Active: accent. */
  ghost: { box: 'size-11 aria-pressed:text-primary', icon: 'md', weight: 'regular' },
  /** Round 48 on surface: speed, code toggle. Active: accent tint. */
  round: {
    box: 'size-12 bg-surface aria-pressed:bg-primary-soft aria-pressed:text-primary',
    icon: 'sm',
    weight: 'regular',
  },
  /** Outlined 56: previous and next step. */
  step: { box: 'size-14 border-control border-line-strong', icon: 'md', weight: 'regular' },
  /** Solid accent 72: play and pause, the largest control on the lesson screen. */
  play: {
    box: 'size-18 border-hairline border-transparent border-t-on-primary/25 bg-primary text-on-primary',
    icon: 'lg',
    weight: 'fill',
  },
} as const satisfies Record<string, { box: string; icon: IconSize; weight: IconWeight }>;

export type IconButtonVariant = keyof typeof VARIANTS;

export type IconButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'className' | 'aria-label' | 'aria-pressed'
> & {
  /** Spoken label and tooltip; required because the button has no visible text. */
  label: string;
  icon?: IconName;
  /** Short mono text instead of an icon, e.g. the playback speed "1×". */
  text?: string;
  variant?: IconButtonVariant;
  /** A toggle's state (code panel open, bookmarked). Leave out for plain actions. */
  active?: boolean;
  iconWeight?: IconWeight;
  /** The keyboard shortcut, shown in the tooltip (W-101). */
  shortcut?: string;
  /** Off where the icon speaks for itself and a tooltip would get in the way (a dialog's close). */
  tooltip?: boolean;
  /** Layout within the parent only. */
  className?: string;
};

/** An icon-only button with a name-and-shortcut tooltip. Every variant is at least 44 × 44. */
export function IconButton({
  label,
  icon,
  text,
  variant = 'ghost',
  active,
  iconWeight,
  shortcut,
  tooltip = true,
  className = '',
  ...rest
}: IconButtonProps) {
  const spec = VARIANTS[variant];
  const button = (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      className={`pressable tint inline-flex shrink-0 items-center justify-center rounded-full text-ink disabled:cursor-not-allowed disabled:opacity-50 ${spec.box} ${className}`}
      {...rest}
    >
      {icon ? (
        <Icon name={icon} size={spec.icon} weight={iconWeight ?? spec.weight} />
      ) : (
        <span className="font-mono text-value font-medium tabular-nums">{text}</span>
      )}
    </button>
  );
  return tooltip ? (
    <Tooltip text={label} shortcut={shortcut}>
      {button}
    </Tooltip>
  ) : (
    button
  );
}

export type IconLinkProps = {
  href: string;
  /** Spoken label and tooltip. */
  label: string;
  icon: IconName;
  shortcut?: string;
  className?: string;
};

/** An IconButton that goes somewhere: a ghost-style link with the same tooltip. */
export function IconLink({ href, label, icon, shortcut, className = '' }: IconLinkProps) {
  return (
    <Tooltip text={label} shortcut={shortcut}>
      <Link
        href={href}
        aria-label={label}
        className={`pressable tint inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink ${className}`}
      >
        <Icon name={icon} size="md" />
      </Link>
    </Tooltip>
  );
}
