import type { ColorToken } from '@/theme';

import { Icon, type IconWeight } from './icon';
import type { IconName } from './icons';

const TONES = {
  /** Streak and other "now" moments. */
  signal: { surface: 'bg-signal-soft', icon: 'signal' },
  primary: { surface: 'bg-primary-soft', icon: 'primary' },
  neutral: { surface: 'bg-surface', icon: 'ink' },
} as const satisfies Record<string, { surface: string; icon: ColorToken }>;

export type ChipTone = keyof typeof TONES;

export type ChipProps = {
  /** Mono value, e.g. the streak count "4". */
  value?: string;
  /** Muted unit or label after the value, e.g. "days". */
  text?: string;
  icon?: IconName;
  iconWeight?: IconWeight;
  tone?: ChipTone;
  /** Read as one phrase instead of the pieces, e.g. "4 day streak". */
  label?: string;
  className?: string;
};

/** A small capsule of status: an icon, a mono value and a muted word. Not interactive. */
export function Chip({
  value,
  text,
  icon,
  iconWeight = 'fill',
  tone = 'neutral',
  label,
  className = '',
}: ChipProps) {
  const spec = TONES[tone];
  return (
    <span
      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 ${spec.surface} ${className}`}
    >
      {label ? <span className="sr-only">{label}</span> : null}
      <span aria-hidden={label ? true : undefined} className="inline-flex items-center gap-1.5">
        {icon ? <Icon name={icon} size="xs" tone={spec.icon} weight={iconWeight} /> : null}
        {value ? (
          <span className="font-mono text-value font-bold tabular-nums">{value}</span>
        ) : null}
        {text ? <span className="text-label text-muted">{text}</span> : null}
      </span>
    </span>
  );
}
