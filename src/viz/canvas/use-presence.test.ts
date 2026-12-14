import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useEffect } from 'react';

import { usePresence } from './use-presence';

type Item = { id: string };
const items = (...ids: string[]): Item[] => ids.map((id) => ({ id }));
const view = (result: { current: { present: { item: Item; exiting: boolean }[] } }) =>
  result.current.present.map(({ item, exiting }) => (exiting ? `${item.id}(leaving)` : item.id));

describe('usePresence', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('settles when given a new list of the same items', async () => {
    const { result, rerender } = await renderHook(
      ({ list }: { list: Item[] }) => usePresence(list, 200),
      { initialProps: { list: items('a', 'b') } },
    );
    await rerender({ list: items('a', 'b') });
    expect(view(result)).toEqual(['a', 'b']);
  });

  it('gives the list before this one', async () => {
    const first = items('a');
    const { result, rerender } = await renderHook(
      ({ list }: { list: Item[] }) => usePresence(list, 200),
      { initialProps: { list: first } },
    );
    expect(result.current.previous).toBe(first);
    await rerender({ list: items('a', 'b') });
    expect(result.current.previous).toBe(first);
  });

  it('never drops a leaving item, not even for one render', async () => {
    const seen: string[][] = [];
    const { rerender } = await renderHook(
      ({ list }: { list: Item[] }) => {
        const { present } = usePresence(list, 200);
        // Effects run only for renders that reached the page.
        useEffect(() => {
          seen.push(present.map(({ item }) => item.id));
        });
      },
      { initialProps: { list: items('a', 'b') } },
    );
    await rerender({ list: items('a') });
    expect(seen.every((ids) => ids.includes('b'))).toBe(true);
    await act(async () => {
      vi.advanceTimersByTime(200);
    });
    expect(seen.at(-1)).toEqual(['a']);
  });

  it('gives an item that leaves twice its full exit the second time', async () => {
    const { result, rerender } = await renderHook(
      ({ list }: { list: Item[] }) => usePresence(list, 200),
      { initialProps: { list: items('a', 'b') } },
    );
    await rerender({ list: items('a') });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    await rerender({ list: items('a', 'b') });
    await rerender({ list: items('a') });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    expect(view(result)).toEqual(['a', 'b(leaving)']);
  });

  it('keeps a removed item, marked leaving, in its old place until the exit ends', async () => {
    const { result, rerender } = await renderHook(
      ({ list }: { list: Item[] }) => usePresence(list, 200),
      {
        initialProps: { list: items('a', 'b', 'c') },
      },
    );

    await rerender({ list: items('a', 'c') });
    expect(view(result)).toEqual(['a', 'b(leaving)', 'c']);

    await act(async () => {
      vi.advanceTimersByTime(199);
    });
    expect(view(result)).toEqual(['a', 'b(leaving)', 'c']);

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(view(result)).toEqual(['a', 'c']);
  });

  it('cancels the exit when the item comes back', async () => {
    const { result, rerender } = await renderHook(
      ({ list }: { list: Item[] }) => usePresence(list, 200),
      {
        initialProps: { list: items('a', 'b') },
      },
    );

    await rerender({ list: items('a') });
    await rerender({ list: items('a', 'b') });
    await act(async () => {
      vi.advanceTimersByTime(500);
    });
    expect(view(result)).toEqual(['a', 'b']);
  });
});
