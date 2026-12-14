import { useEffect, useRef, useState } from 'react';

export type Presence<T> = { item: T; exiting: boolean };

type Leaving<T> = { item: T; index: number };

/**
 * Keeps items that just disappeared for `exitMs`, marked `exiting`, so they can fade out instead
 * of vanishing. An item that comes back before its exit finishes is simply present again.
 * Exiting items keep their last position in the list. `previous` is the list before this one, so
 * something new can start from where things were.
 *
 * Who is leaving is worked out while rendering, not in an effect. An effect runs after React has
 * already taken the item off the page, and putting it back makes a new element that starts
 * invisible, so nothing would fade. `items` must therefore be a prop or memoized: a list built in
 * the component that calls this would be new on every pass, and never settle.
 */
export function usePresence<T extends { id: string }>(items: readonly T[], exitMs: number) {
  const [state, setState] = useState<{
    items: readonly T[];
    previous: readonly T[];
    exiting: ReadonlyMap<string, Leaving<T>>;
  }>(() => ({ items, previous: items, exiting: new Map() }));
  const timers = useRef(
    new Map<string, { entry: unknown; timer: ReturnType<typeof setTimeout> }>(),
  );

  if (items !== state.items) {
    setState({
      items,
      previous: state.items,
      exiting: nextExiting(state.items, items, state.exiting),
    });
  }

  const { previous, exiting } = state;
  useEffect(() => {
    const running = timers.current;
    for (const [id, { entry, timer }] of running) {
      if (exiting.get(id) === entry) continue;
      clearTimeout(timer);
      running.delete(id);
    }
    for (const [id, entry] of exiting) {
      if (running.has(id)) continue;
      const timer = setTimeout(() => {
        running.delete(id);
        setState((before) => {
          if (before.exiting.get(id) !== entry) return before;
          const next = new Map(before.exiting);
          next.delete(id);
          return { ...before, exiting: next };
        });
      }, exitMs);
      running.set(id, { entry, timer });
    }
  }, [exiting, exitMs]);

  useEffect(() => {
    const running = timers.current;
    return () => {
      for (const { timer } of running.values()) clearTimeout(timer);
      running.clear();
    };
  }, []);

  const present: Presence<T>[] = items.map((item) => ({ item, exiting: false }));
  for (const { item, index } of exiting.values()) {
    present.splice(Math.min(index, present.length), 0, { item, exiting: true });
  }
  return { present, previous };
}

/** Adds what `items` no longer has, and drops what came back. The same map when neither happened. */
function nextExiting<T extends { id: string }>(
  before: readonly T[],
  items: readonly T[],
  exiting: ReadonlyMap<string, Leaving<T>>,
): ReadonlyMap<string, Leaving<T>> {
  const current = new Set(items.map((item) => item.id));
  const left = before.flatMap((item, index) => (current.has(item.id) ? [] : [{ item, index }]));
  const returned = [...exiting.keys()].filter((id) => current.has(id));
  if (left.length === 0 && returned.length === 0) return exiting;
  const next = new Map(exiting);
  for (const id of returned) next.delete(id);
  for (const entry of left) next.set(entry.item.id, entry);
  return next;
}
