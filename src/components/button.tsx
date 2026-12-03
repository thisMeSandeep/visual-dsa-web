import Link from 'next/link';
import type { ComponentPropsWithRef } from 'react';

import { Icon, type IconWeight } from './icon';
import type { IconName } from './icons';

const VARIANTS = {
  /** Solid accent: the one main action on a screen. A faint light rim along the top edge gives the
   * fill a lit, pressed-metal edge without a shadow or gradient. */
  primary: 'border-hairline border-transparent border-t-on-primary/25 bg-primary text-on-primary',
  /** Accent tint: secondary actions next to a primary one (Pop, Peek). */
  tinted: 'bg-primary-soft text-primary',
  /** Mode buttons on the Topic screen. */
  sandbox: 'bg-mode-sandbox-soft text-mode-sandbox-ink',
  practice: 'bg-mode-practice-soft text-mode-practice-ink',
  /** Outlined: the second action beside a primary one. */
  secondary: 'border-hairline border-line-input/40 text-ink',
  /** On the Home hero's picture: the main action, solid light, and a second one in glass. */
  light: 'bg-on-image text-on-image-ink text-shadow-none focus-visible:outline-on-image',
  glass: 'glass border-hairline border-glass-line text-on-image focus-visible:outline-on-image',
  /** Opaque and quiet: a second action on a tinted panel, where a tint on a tint loses contrast. */
  neutral: 'border-hairline border-line-input/40 bg-surface-raised text-ink',
  /** Over the pastel meadow (Settings): frosted glass. */
  frost: 'frost border-hairline border-line text-ink',
} as const;

const SIZES = {
  /** Height 48 capsule: the Home hero's actions. */
  lg: 'h-12 rounded-full px-6 text-body',
  /** Height 44: main actions. */
  md: 'h-11 rounded-md px-5 text-body-sm',
  /** Height 40 (44 for a finger): buttons in a row or grid, often three to a row. */
  compact: 'h-10 rounded-md px-3 text-body-sm pointer-coarse:h-11',
  /** Height 36 capsule (44 for a finger), used inside cards (Resume). */
  pill: 'h-9 rounded-full px-4 text-body-sm pointer-coarse:h-11',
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
  const classes = `pressable tint inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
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
