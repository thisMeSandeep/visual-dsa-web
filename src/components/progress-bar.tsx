const TRACKS = {
  /** On the page background. */
  default: 'bg-line',
  /** On an accent-tinted card (Continue card). */
  tinted: 'bg-primary-track',
} as const;

/** The fill: the accent, or green for something finished perfectly (a full quiz score). */
const FILLS = { primary: 'bg-primary', success: 'bg-success' } as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export type ProgressBarProps = {
  /** 0–1. */
  value: number;
  track?: keyof typeof TRACKS;
  tone?: keyof typeof FILLS;
  /**
   * Names the bar for screen readers. Leave it out when the text beside it says the same (a card's
   * "3/6"): the bar is then hidden from screen readers as decoration.
   */
  label?: string;
  className?: string;
};

/** A thin bar filling with the accent. */
export function ProgressBar({
  value,
  track = 'default',
  tone = 'primary',
  label,
  className = '',
}: ProgressBarProps) {
  const ratio = clamp(value);
  const a11y = label
    ? {
        role: 'progressbar',
        'aria-label': label,
        'aria-valuemin': 0,
        'aria-valuemax': 1,
        'aria-valuenow': ratio,
      }
    : { 'aria-hidden': true };
  return (
    <div {...a11y} className={`h-1 overflow-hidden rounded-full ${TRACKS[track]} ${className}`}>
      <div
        className={`h-full origin-left rounded-full ${FILLS[tone]} transition-transform duration-panel-in ease-out-strong`}
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  );
}

export type SegmentedProgressProps = {
  total: number;
  done: number;
  /** As ProgressBar: without it, the segments are decoration. */
  label?: string;
  className?: string;
};

/** One segment per item (a quiz's questions), the finished ones filled. */
export function SegmentedProgress({ total, done, label, className = '' }: SegmentedProgressProps) {
  const a11y = label
    ? {
        role: 'progressbar',
        'aria-label': label,
        'aria-valuemin': 0,
        'aria-valuemax': total,
        'aria-valuenow': done,
      }
    : { 'aria-hidden': true };
  return (
    <div {...a11y} className={`flex gap-1 ${className}`}>
      {Array.from({ length: total }, (_, index) => (
        <div
          key={index}
          className={`h-1 flex-1 rounded-full ${index < done ? 'bg-primary' : 'bg-line'}`}
        />
      ))}
    </div>
  );
}
