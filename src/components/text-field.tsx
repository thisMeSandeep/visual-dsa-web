import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

export type TextFieldProps = Omit<ComponentPropsWithRef<'input'>, 'className' | 'id'> & {
  label: string;
  /** Keep the label for screen readers only, when the placeholder and context say enough. */
  labelHidden?: boolean;
  /** What's wrong and how to fix it, shown under the field and read with it. */
  error?: string | undefined;
  /** A small control inside the field, on the right (e.g. a Random button). */
  accessory?: ReactNode;
  /** Layout within the parent only. */
  className?: string;
};

/** A labelled text input, 56 tall, with an optional error and accessory. */
export function TextField({
  label,
  labelHidden = false,
  error,
  accessory,
  className = '',
  ...inputProps
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className={labelHidden ? 'sr-only' : 'text-label font-medium text-ink-2'}>
        {label}
      </label>
      <div
        className={`flex h-14 items-center gap-1 rounded-lg border-control bg-surface-raised pr-1.5 transition-colors duration-press focus-within:border-primary ${
          error ? 'border-danger' : 'border-line-input'
        }`}
      >
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-full min-w-0 flex-1 rounded-lg bg-transparent pl-4 text-body text-ink placeholder:text-muted focus-visible:outline-none"
          {...inputProps}
        />
        {accessory}
      </div>
      {error ? (
        <p id={errorId} className="text-label text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
