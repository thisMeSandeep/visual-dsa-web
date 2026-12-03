'use client';

import { Tooltip as TooltipPrimitive } from 'radix-ui';
import type { ReactElement } from 'react';

import { config } from '@/config';

/** Shares the tooltip delays across the page. Wraps the app once, in the root layout. */
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Provider
      delayDuration={config.motion.tooltip.delayMs}
      skipDelayDuration={config.motion.tooltip.skipMs}
    >
      {children}
    </TooltipPrimitive.Provider>
  );
}

export type TooltipProps = {
  /** The control's name, as its accessible label says it. */
  text: string;
  /** Its keyboard shortcut, shown as a key (W-101). */
  shortcut?: string | undefined;
  /** One focusable element that takes the trigger's props and ref. */
  children: ReactElement;
};

/** A name-and-shortcut tooltip on hover or keyboard focus. Touch screens never show it. */
export function Tooltip({ text, shortcut, children }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          sideOffset={config.motion.tooltip.offsetPx}
          className="z-50 flex animate-fade-in items-center gap-2 rounded-md bg-ink px-2.5 py-1.5 text-label text-background"
        >
          {text}
          {shortcut ? (
            <kbd className="rounded-sm border-hairline border-muted px-1 font-mono text-index">
              {shortcut}
            </kbd>
          ) : null}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
