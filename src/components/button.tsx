import Link from 'next/link';
import type { ComponentPropsWithRef } from 'react';

import { Icon, type IconWeight } from './icon';
import type { IconName } from './icons';

const VARIANTS = {
  /** Solid accent: the one main action on a screen. */
  primary: 'bg-primary text-on-primary',
  /** Accent tint: secondary actions next to a primary one (Pop, Peek). */
  tinted: 'bg-primary-soft text-primary',
  /** Mode buttons on the Topic screen. */
  sandbox: 'bg-mode-sandbox-soft text-mode-sandbox-ink',
  practice: 'bg-mode-practice-soft text-mode-practice-ink',
  /** Opaque and quiet: a second action on a tinted panel, where a tint on a tint loses contrast. */
  neutral: 'bg-surface-raised text-ink',
} as const;

const SIZES = {
  /** Height 56: main actions. */
  md: 'h-14 rounded-lg px-6 text-body',
  /** Height 52: buttons in a row or grid, often three to a row, so their sides stay tight. */
  compact: 'h-13 rounded-lg px-3 text-body-sm',
  /** Height 44 capsule, used inside cards (Resume). */
  pill: 'h-11 rounded-full px-5 text-body-sm',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

type ButtonOwnProps = {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconWeight?: IconWeight;
  /** Layout within the parent only (flex-1, self-stretch…). */
  className?: string;
};

/** A link when given `href` (navigation), otherwise a button (an action). */
export type ButtonProps = ButtonOwnProps &
  (
    | { href: string }
    | (Omit<ComponentPropsWithRef<'button'>, 'children' | 'className'> & { href?: never })
  );

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  iconWeight = 'regular',
  className = '',
  ...rest
}: ButtonProps) {
  const classes = `pressable tint inline-flex shrink-0 items-center justify-center gap-2 font-bold whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {icon ? <Icon name={icon} size="xs" weight={iconWeight} /> : null}
      {label}
    </>
  );
  if (rest.href !== undefined) {
    return (
      <Link href={rest.href} className={classes}>
        {content}
      </Link>
    );
  }
  const { href: _href, ...buttonProps } = rest;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
