import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings';

import { useReducedMotion } from './use-reduced-motion';

/** A stand-in for the browser's `prefers-reduced-motion` media query, which jsdom lacks. */
function mockSystemSetting(reduce: boolean) {
  const listeners = new Set<() => void>();
  const media = {
    matches: reduce,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal('matchMedia', () => media);
  return {
    set(next: boolean) {
      media.matches = next;
      listeners.forEach((listener) => listener());
    },
  };
}

describe('useReducedMotion', () => {
  beforeEach(() => useSettings.setState(DEFAULT_SETTINGS));
  afterEach(() => vi.unstubAllGlobals());

  it('follows the browser by default, including changes while open', () => {
    const system = mockSystemSetting(true);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
    act(() => system.set(false));
    expect(result.current).toBe(false);
  });

  it('can be forced on or off in Settings', () => {
    mockSystemSetting(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    act(() => useSettings.getState().setReducedMotion('on'));
    expect(result.current).toBe(true);
    act(() => useSettings.getState().setReducedMotion('off'));
    expect(result.current).toBe(false);
  });
});
