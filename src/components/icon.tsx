import { colorVar, type ColorToken } from '@/theme';

import { ICONS, type IconName } from './icons';

/**
 * Regular for UI icons, fill for active and selected states and filled glyphs (play, streak),
 * duotone only for accent spots such as empty states and badges.
 */
export type IconWeight = 'regular' | 'fill' | 'duotone';

/** xs 18 (in buttons) · sm 20 (small icon buttons) · md 22 (headers) · lg 24 (tab bar) */
export type IconSize = 'xs' | 'sm' | 'md' | 'lg';

export type IconProps = {
  name: IconName;
  size?: IconSize;
  /** Default: `currentColor`, the surrounding text colour. */
  tone?: ColorToken;
  weight?: IconWeight;
  /**
   * Set when the icon carries meaning on its own (a "Completed" check). Leave it out for icons
   * next to text or inside a labelled button: those are decorative and hidden from screen readers.
   */
  label?: string;
  /** Layout only (margins, alignment). */
  className?: string;
};

/** An icon from the registry, sized by the --icon-* tokens and coloured by a colour token. */
export function Icon({ name, size = 'md', tone, weight = 'regular', label, className }: IconProps) {
  const Glyph = ICONS[name];
  const side = `var(--icon-${size})`;
  return (
    <Glyph
      weight={weight}
      color={tone ? colorVar(tone) : 'currentColor'}
      className={className}
      style={{ width: side, height: side, flexShrink: 0 }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}
