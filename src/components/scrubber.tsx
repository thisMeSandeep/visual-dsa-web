export type ScrubberProps = {
  /** 1-based step currently shown. */
  current: number;
  total: number;
  className?: string;
};

/**
 * The lesson's position along its steps: a track, a filled part and a thumb. Visual only for now;
 * seeking by click, drag and arrow keys comes with the lesson player.
 */
export function Scrubber({ current, total, className = '' }: ScrubberProps) {
  const ratio = total > 1 ? (current - 1) / (total - 1) : 1;
  const at = `calc(${ratio} * 100%)`;
  return (
    <div
      role="progressbar"
      aria-label="Lesson progress"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-valuetext={`Step ${current} of ${total}`}
      className={`relative flex h-3.5 items-center ${className}`}
    >
      <div className="h-1 w-full rounded-full bg-line" />
      <div className="absolute left-0 h-1 rounded-full bg-primary" style={{ width: at }} />
      <div
        className="absolute size-3.5 -translate-x-1/2 rounded-full bg-primary"
        style={{ left: at }}
      />
    </div>
  );
}
