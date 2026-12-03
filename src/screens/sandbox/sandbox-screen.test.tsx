import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TooltipProvider } from '@/components/tooltip';
import { getTopicMeta } from '@/content/registry';

import { SandboxScreen } from './sandbox-screen';

// The canvas has its own tests; here it only names the step.
vi.mock('@/viz/visualization', () => ({
  Visualization: ({ label }: { label: string }) => <div role="img" aria-label={label} />,
}));

function open(topicId: string) {
  render(
    <TooltipProvider>
      <SandboxScreen topic={getTopicMeta(topicId)!} />
    </TooltipProvider>,
  );
}
const stat = (label: string) =>
  within(screen.getByRole('list', { name: 'Stats' })).getByText(label).nextSibling?.textContent;
const button = (name: string) => screen.getByRole('button', { name });
/** Runs the trace to its last step, as autoplay would. */
const toEnd = () => fireEvent.keyDown(window, { key: 'End' });

describe('SandboxScreen', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
  });

  it('pushes with Enter, pops with a button, and undoes and resets', () => {
    open('stack');
    const size = Number(stat('Size'));
    const field = screen.getByRole('textbox', { name: /Value/ });
    expect(button('Undo')).toHaveProperty('disabled', true);

    fireEvent.change(field, { target: { value: '42' } });
    fireEvent.submit(field.closest('form')!);
    toEnd();
    expect(stat('Size')).toBe(String(size + 1));
    expect(stat('Top')).toBe('42');
    expect(field).toHaveProperty('value', '');

    fireEvent.click(button('Pop'));
    toEnd();
    expect(stat('Size')).toBe(String(size));

    fireEvent.keyDown(window, { key: 'u' });
    expect(stat('Size')).toBe(String(size + 1));
    fireEvent.click(button('Reset'));
    expect(stat('Size')).toBe(String(size));
  });

  it('shows a bad value under its field and runs nothing', () => {
    open('stack');
    const field = screen.getByRole('textbox', { name: /Value/ });
    fireEvent.change(field, { target: { value: 'abc' } });
    fireEvent.click(button('Push'));
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(button('Undo')).toHaveProperty('disabled', true);
    fireEvent.change(field, { target: { value: '7' } });
    expect(field.getAttribute('aria-invalid')).toBeNull();
  });

  it('shows an engine error as a canvas step: popping an empty stack', () => {
    open('stack');
    fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
    fireEvent.click(button('Pop'));
    toEnd();
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/empty/i);
    expect(within(screen.getByRole('main')).getByText(/underflow/i)).toBeDefined();
  });

  it('switches tools and fills the expression from the preset', () => {
    open('stack');
    fireEvent.click(screen.getByRole('radio', { name: 'Bracket checker' }));
    const field = screen.getByRole('textbox', { name: 'Expression' });
    expect((field as HTMLInputElement).value).not.toBe('');
    fireEvent.click(button('Check'));
    act(() => toEnd());
    expect(within(screen.getByRole('main')).getAllByText(/balanced/i).length).toBeGreaterThan(0);
  });

  it('runs a keyed operation with every field it needs', () => {
    open('array');
    fireEvent.click(button('Insert'));
    expect(screen.getByRole('textbox', { name: 'Index' }).getAttribute('aria-invalid')).toBe(
      'true',
    );
    expect(screen.getByRole('textbox', { name: /Value/ }).getAttribute('aria-invalid')).toBe(
      'true',
    );
  });
});
