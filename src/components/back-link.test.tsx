import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

let pathname = '/topic/stack/play';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

const { BackLink, NavigationTracker } = await import('./back-link');

let back: MockInstance<History['back']>;
beforeEach(() => {
  back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  back.mockRestore();
});

describe('BackLink', () => {
  it('follows its own link when the learner arrived from outside the site', () => {
    render(
      <>
        <NavigationTracker />
        <BackLink fallback="/topic/stack" />
      </>,
    );
    const link = screen.getByRole('link', { name: 'Back' });
    expect(link.getAttribute('href')).toBe('/topic/stack');
    expect(fireEvent.click(link)).toBe(true);
    expect(back).not.toHaveBeenCalled();
  });

  it('goes back in history after a page change inside the site', () => {
    const { rerender } = render(
      <>
        <NavigationTracker />
        <BackLink fallback="/topic/stack" />
      </>,
    );
    pathname = '/topic/stack/practice';
    rerender(
      <>
        <NavigationTracker />
        <BackLink fallback="/topic/stack" />
      </>,
    );
    const link = screen.getByRole('link', { name: 'Back' });
    // A modified click still opens the link (a new tab), without going back.
    fireEvent.click(link, { metaKey: true });
    expect(back).not.toHaveBeenCalled();
    expect(fireEvent.click(link)).toBe(false);
    expect(back).toHaveBeenCalledOnce();
  });
});
