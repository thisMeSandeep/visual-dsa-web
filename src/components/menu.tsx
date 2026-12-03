'use client';

import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import type { ReactElement, ReactNode } from 'react';

import { config } from '@/config';

import { Icon } from './icon';
import type { IconName } from './icons';
import { Tooltip } from './tooltip';

export type MenuProps = {
  /** The button that opens it (an IconButton with `tooltip={false}`, or any button). */
  trigger: ReactElement;
  /** Names the menu, and the trigger's tooltip. */
  label: string;
  /** Keys shown in the trigger's tooltip. */
  shortcut?: string | undefined;
  children: ReactNode;
};

/** A dropdown menu: arrow keys move, Enter picks, Escape closes and returns focus. */
export function Menu({ trigger, label, shortcut, children }: MenuProps) {
  return (
    <DropdownMenu.Root>
      <Tooltip text={label} shortcut={shortcut}>
        <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      </Tooltip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          aria-label={label}
          align="end"
          sideOffset={config.motion.tooltip.offsetPx}
          className="z-50 flex min-w-56 flex-col overflow-y-auto rounded-lg border-hairline border-line bg-surface-raised p-1.5 text-ink state-open:animate-fade-in state-closed:animate-fade-out"
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const ITEM =
  'flex min-h-touch cursor-pointer items-center gap-3 rounded-md px-3 text-body outline-none select-none data-highlighted:bg-hover';

export function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: IconName;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.Item asChild>
      <Link href={href} className={ITEM}>
        <Icon name={icon} size="sm" />
        {children}
      </Link>
    </DropdownMenu.Item>
  );
}

export function MenuItem({
  icon,
  onSelect,
  children,
}: {
  icon: IconName;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.Item onSelect={onSelect} className={ITEM}>
      <Icon name={icon} size="sm" />
      {children}
    </DropdownMenu.Item>
  );
}

export type MenuRadioGroupProps<T extends string | number> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
};

/** A labelled set of choices, the picked one ticked. */
export function MenuRadioGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: MenuRadioGroupProps<T>) {
  return (
    <DropdownMenu.Group>
      <DropdownMenu.Label className="px-3 pt-2 pb-1 text-label text-muted">
        {label}
      </DropdownMenu.Label>
      <DropdownMenu.RadioGroup
        value={String(value)}
        onValueChange={(picked) => {
          const option = options.find((o) => String(o.value) === picked);
          if (option) onChange(option.value);
        }}
      >
        {options.map((option) => (
          <DropdownMenu.RadioItem key={option.value} value={String(option.value)} className={ITEM}>
            <span className="flex size-5 items-center justify-center text-primary">
              <DropdownMenu.ItemIndicator>
                <Icon name="done" size="xs" />
              </DropdownMenu.ItemIndicator>
            </span>
            {option.label}
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Group>
  );
}

export function MenuSeparator() {
  return <DropdownMenu.Separator className="my-1 border-t-hairline border-line" />;
}
