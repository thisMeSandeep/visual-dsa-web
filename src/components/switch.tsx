'use client';

import { Switch as SwitchPrimitive } from 'radix-ui';
import { useId } from 'react';

export type SwitchProps = {
  label: string;
  /** A muted line under the label. */
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** A labelled on/off row. The label is clickable too, and the switch itself is 44 tall. */
export function Switch({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  className = '',
}: SwitchProps) {
  const id = useId();
  const descriptionId = `${id}-description`;
  return (
    <div className={`flex min-h-touch items-center justify-between gap-4 ${className}`}>
      <label htmlFor={id} className="flex flex-col gap-0.5">
        <span className="text-body text-ink">{label}</span>
        {description ? (
          <span id={descriptionId} className="text-label text-muted">
            {description}
          </span>
        ) : null}
      </label>
      <SwitchPrimitive.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
        className="group pressable relative h-11 w-14 shrink-0 rounded-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="absolute inset-x-1 top-2 h-7 rounded-full bg-line-strong transition-colors duration-press group-aria-checked:bg-primary" />
        <SwitchPrimitive.Thumb className="absolute top-3 left-2 size-5 rounded-full bg-ink-2 transition-transform duration-press ease-out-strong group-aria-checked:translate-x-5 group-aria-checked:bg-on-primary" />
      </SwitchPrimitive.Root>
    </div>
  );
}
