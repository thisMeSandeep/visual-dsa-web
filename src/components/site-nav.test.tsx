import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

const { SiteNav } = await import('./site-nav');

afterEach(cleanup);

/** The section the top bar marks as current on `path`, or undefined. */
function currentSection(path: string) {
  pathname = path;
  render(<SiteNav patternTopicIds={['two-pointers']} />);
  const current = screen
    .getAllByRole('link')
    .find((link) => link.getAttribute('aria-current') === 'page');
  return current?.textContent ?? undefined;
}

describe('SiteNav', () => {
  it('lists the sections in order', () => {
    pathname = '/';
    render(<SiteNav patternTopicIds={[]} />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const labels = [...nav.querySelectorAll('ul a')].map((link) => link.textContent);
    expect(labels).toEqual(['Learn', 'Patterns', 'Cheat sheet', 'Practice', 'Settings']);
  });

  it.each([
    ['/', 'Learn'],
    ['/topic/stack', 'Learn'],
    ['/topic/stack/learn', 'Learn'],
    ['/patterns', 'Patterns'],
    ['/patterns/cheat-sheet', 'Cheat sheet'],
    ['/topic/two-pointers', 'Patterns'],
    ['/topic/two-pointers/play', 'Patterns'],
    ['/topic/two-pointers/practice', 'Practice'],
    ['/topic/stack/practice', 'Practice'],
    ['/revise', 'Practice'],
    ['/settings', 'Settings'],
  ])('marks %s as %s', (path, section) => {
    expect(currentSection(path)).toBe(section);
  });

  it('marks nothing on a page outside the sections', () => {
    expect(currentSection('/no-such-page')).toBeUndefined();
  });
});
