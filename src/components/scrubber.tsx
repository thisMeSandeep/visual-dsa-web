'use client';

import { Slider } from 'radix-ui';

export type ScrubberProps = {
  /** 1-based step currently shown. */
  current: number;
  total: number;
  /** Seek to a step (0-based). Without it the scrubber only shows progress. */
  onSeek?: (index: number) => void;
  className?: string;
};

const TRACK = 'h-1 w-full rounded-full bg-line';
const THUMB = 'size-3.5 rounded-full bg-primary';

/**
 * The lesson's position along its steps (F-403). With `onSeek` it's a slider: click or drag the
 * track, or focus the thumb and use the arrow keys, Page Up / Down, Home and End. Screen readers
 * hear "Step 6 of 70".
 */
export function Scrubber({ current, total, onSeek, className = '' }: ScrubberProps) {
  const valueText = `Step ${current} of ${total}`;
  if (onSeek && total > 1) {
    return (
      <Slider.Root
        min={1}
        max={total}
        step={1}
        value={[current]}
        onValueChange={([value]) => value !== undefined && onSeek(value - 1)}
        className={`relative flex h-touch cursor-pointer touch-none items-center select-none ${className}`}
      >
        <Slider.Track className={`relative ${TRACK}`}>
          <Slider.Range className="absolute h-full rounded-full bg-primary" />
        </Slider.Track>
        <Slider.Thumb
          aria-label="Lesson position"
          aria-valuetext={valueText}
          className={`block ${THUMB}`}
        />
      </Slider.Root>
    );
  }
  const at = `calc(${total > 1 ? (current - 1) / (total - 1) : 1} * 100%)`;
  return (
    <div
      role="progressbar"
      aria-label="Lesson progress"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-valuetext={valueText}
      className={`relative flex h-3.5 items-center ${className}`}
    >
      <div className={TRACK} />
      <div className="absolute left-0 h-1 rounded-full bg-primary" style={{ width: at }} />
      <div className={`absolute -translate-x-1/2 ${THUMB}`} style={{ left: at }} />
    </div>
  );
}
