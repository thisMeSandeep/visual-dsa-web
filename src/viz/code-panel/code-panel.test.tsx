import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TooltipProvider } from '@/components/tooltip';

import { CodePanel } from './code-panel';
import type { CodePanelSample } from './types';

const sample: CodePanelSample = {
  source: 'push(x)\n  top = x',
  lines: [
    [
      ['push', 'name'],
      ['(x)', 'plain'],
    ],
    [['  top = x', 'plain']],
  ],
  lineIds: { assign: [1] },
};

function show(props: Partial<Parameters<typeof CodePanel>[0]> = {}) {
  const onLanguageChange = vi.fn();
  render(
    <TooltipProvider>
      <CodePanel
        sample={sample}
        language="javascript"
        onLanguageChange={onLanguageChange}
        lineId="assign"
        {...props}
      />
    </TooltipProvider>,
  );
  return { onLanguageChange };
}

describe('CodePanel', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  it('highlights the step’s lines and tells screen readers which is current', () => {
    show();
    const current = screen.getByText('Current line:').closest('[data-line]')!;
    expect(current.className).toContain('bg-signal-soft');
    expect(current.textContent).toContain('top = x');
  });

  it('switches language from its tabs', () => {
    const { onLanguageChange } = show();
    expect(screen.getByRole('tab', { name: 'JavaScript' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Python' }));
    expect(onLanguageChange).toHaveBeenCalledWith('python');
  });

  it('copies the source without line markers', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(writeText).toHaveBeenCalledWith(sample.source);
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeDefined();
  });

  it('marks variables that changed since the step before', () => {
    show({ vars: { top: '42', size: '2' }, previousVars: { top: '17', size: '2' } });
    expect(screen.getByText('top = 42').className).toContain('text-signal-ink');
    expect(screen.getByText('size = 2').className).toContain('text-ink-2');
  });
});
