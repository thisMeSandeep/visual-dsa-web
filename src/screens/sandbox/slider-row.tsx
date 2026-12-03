'use client';

import { Slider } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';

import { config } from '@/config';

import { positionOf, valueAt, type SliderRange } from './slider-scale';

/**
 * A labelled slider for one value, such as Big O's n. While it moves, the label follows; once it
 * has been still for a moment it reports the value, so a drag is one change (and one undo), not
 * one per pixel. Between drags it shows `value`, so it follows undo and presets.
 */
export function SliderRow({
  label,
  value,
  range,
  onSettle,
}: {
  label: string;
  value: number;
  range: SliderRange;
  onSettle: (value: number) => void;
}) {
  const [dragging, setDragging] = useState<number>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const position = dragging ?? positionOf(value, range);
  const shown = valueAt(position, range);
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 font-mono text-value font-medium tabular-nums" aria-hidden>
        {label} = {shown}
      </span>
      <Slider.Root
        min={0}
        max={config.sandbox.sliderPositions}
        step={1}
        value={[position]}
        onValueChange={([next]) => {
          if (next === undefined) return;
          setDragging(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            setDragging(undefined);
            onSettle(valueAt(next, range));
          }, config.sandbox.sliderSettleMs);
        }}
        className="relative flex h-touch flex-1 cursor-pointer touch-none items-center select-none"
      >
        <Slider.Track className="relative h-1 w-full rounded-full bg-line">
          <Slider.Range className="absolute h-full rounded-full bg-primary" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={label}
          aria-valuetext={`${label} = ${shown}`}
          className="block size-4 rounded-full bg-primary"
        />
      </Slider.Root>
    </div>
  );
}
