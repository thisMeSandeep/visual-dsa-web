'use client';

import { Dialog } from '@/components/dialog';
import { config } from '@/config';
import type { ShortcutId } from '@/config/shortcuts';

export type ShortcutsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The shortcuts this screen supports, in the order to list them. */
  available: readonly ShortcutId[];
};

/** Every shortcut on this screen, opened with `?` (W-101). */
export function ShortcutsDialog({ open, onOpenChange, available }: ShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Keyboard shortcuts">
      <dl className="flex flex-col border-t-hairline border-line">
        {available.map((id) => {
          const shortcut = config.shortcuts[id];
          return (
            <div
              key={id}
              className="flex min-h-touch items-center justify-between gap-4 border-b-hairline border-line"
            >
              <dt className="text-body text-ink-2">{shortcut.description}</dt>
              <dd>
                <kbd className="inline-flex min-w-8 justify-center rounded-sm border-hairline border-line-strong px-1.5 py-0.5 font-mono text-index text-ink">
                  {shortcut.label}
                </kbd>
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="text-label text-muted">
        Shortcuts pause while you type, or while a panel or menu is open.
      </p>
    </Dialog>
  );
}
