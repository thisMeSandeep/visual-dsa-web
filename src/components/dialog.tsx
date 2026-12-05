'use client';

import { Dialog as DialogPrimitive } from 'radix-ui';
import { useRef, type ReactElement, type ReactNode } from 'react';

import { IconButton } from './icon-button';

type OverlayProps = {
  /** Controlled open state; leave out to let the trigger open it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The button that opens it, if any (it must take props and a ref, like Button). */
  trigger?: ReactElement;
  title: string;
  /** One line under the title, read when the dialog opens. */
  description?: string;
  children: ReactNode;
};

type DialogOnlyProps = {
  /** `wide` for a document (the reference sheet), `video` for a 16:9 player; from md up only. */
  size?: 'default' | 'wide' | 'video';
};

export type DialogProps = OverlayProps & DialogOnlyProps;
export type SidePanelProps = OverlayProps;

const SHELLS = {
  /** A bottom sheet on narrow screens; a centred card from md up. */
  dialog: {
    overlay: 'items-end justify-center pt-12 md:items-center md:p-6',
    content:
      'max-h-full w-full rounded-t-xl p-6 pb-8 state-open:animate-sheet-in state-closed:animate-sheet-out md:rounded-xl md:pb-6 md:state-open:animate-dialog-in md:state-closed:animate-dialog-out',
  },
  /** Full height from the right edge (the lesson's chapter list). */
  panel: {
    overlay: 'justify-end',
    content:
      'h-full w-full max-w-panel p-6 state-open:animate-panel-in state-closed:animate-panel-out',
  },
} as const;

function Overlay({
  shell,
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  width = '',
}: OverlayProps & { shell: keyof typeof SHELLS; width?: string }) {
  const classes = SHELLS[shell];
  // Opened without a Radix trigger (a key, or a button that isn't one), Radix would send focus to
  // the missing trigger on close, so it'd land on <body>. Return it to whatever had it instead.
  const returnTo = useRef<HTMLElement | null>(null);
  return (
    <DialogPrimitive.Root
      {...(open === undefined ? {} : { open })}
      {...(onOpenChange ? { onOpenChange } : {})}
    >
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={`fixed inset-0 z-40 flex bg-scrim state-open:animate-fade-in state-closed:animate-fade-out ${classes.overlay}`}
        >
          <DialogPrimitive.Content
            {...(description ? {} : { 'aria-describedby': undefined })}
            onOpenAutoFocus={() => {
              const active = document.activeElement;
              returnTo.current =
                active instanceof HTMLElement && active !== document.body ? active : null;
            }}
            onCloseAutoFocus={(event) => {
              if (trigger || !returnTo.current?.isConnected) return;
              event.preventDefault();
              returnTo.current.focus();
            }}
            className={`flex flex-col gap-4 overflow-y-auto bg-background text-ink ${classes.content} ${width}`}
          >
            <div className="flex items-start justify-between gap-4">
              <DialogPrimitive.Title className="pt-2 text-headline">{title}</DialogPrimitive.Title>
              <DialogPrimitive.Close asChild>
                <IconButton icon="close" label="Close" tooltip={false} className="-mr-2.5" />
              </DialogPrimitive.Close>
            </div>
            {description ? (
              <DialogPrimitive.Description className="text-body text-ink-2">
                {description}
              </DialogPrimitive.Description>
            ) : null}
            {children}
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * A modal: focus moves in and is trapped, Escape or the close button dismisses it, and focus
 * returns to whatever opened it.
 */
const DIALOG_WIDTHS = {
  default: 'md:max-w-dialog',
  wide: 'md:max-w-dialog-wide',
  video: 'md:max-w-dialog-video',
} as const;

export function Dialog({ size = 'default', ...props }: DialogProps) {
  return <Overlay shell="dialog" width={DIALOG_WIDTHS[size]} {...props} />;
}

/** A modal panel sliding in from the right edge. Same behaviour as Dialog. */
export function SidePanel(props: SidePanelProps) {
  return <Overlay shell="panel" {...props} />;
}
