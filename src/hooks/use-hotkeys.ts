import { useEffect, useRef } from 'react';

import { config } from '@/config';
import type { ShortcutId } from '@/config/shortcuts';

/** Each gets the key pressed, for shortcuts with several (the quiz's 1–4). */
export type HotkeyHandlers = Partial<Record<ShortcutId, (key: string) => void>>;

const OWN_KEYS =
  '[role=dialog],[role=menu],[role=slider],[role=radiogroup],[role=tablist],[role=listbox]';
const ACTIVATES = 'button,a[href],summary,[role=button],[role=link],[role=switch],[role=checkbox]';

/** True when the key belongs to whatever has focus, not to the page's shortcuts. */
function ownedByTarget(event: KeyboardEvent): boolean {
  const target = event.target;
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  if (target.closest('input,textarea,select')) return true;
  // Dialogs, menus and sliders use the arrow keys, Home and End themselves.
  if (target.closest(OWN_KEYS)) return true;
  // Space and Enter press a focused button; the page shouldn't also play or continue.
  return (event.key === ' ' || event.key === 'Enter') && target.closest(ACTIVATES) !== null;
}

const normalise = (key: string) => (key.length === 1 ? key.toLowerCase() : key);

/**
 * The page's keyboard shortcuts (config.shortcuts). Ignored while typing in a field, inside a
 * dialog or menu, with Ctrl, Cmd or Alt held (browser shortcuts), and when something else has
 * already handled the key.
 */
export function useHotkeys(handlers: HotkeyHandlers) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (ownedByTarget(event)) return;
      const key = normalise(event.key);
      for (const [id, shortcut] of Object.entries(config.shortcuts)) {
        const run = latest.current[id as ShortcutId];
        if (run && (shortcut.keys as readonly string[]).includes(key)) {
          event.preventDefault();
          run(key);
          return;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
