import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useHotkeys, type HotkeyHandlers } from './use-hotkeys';

function Harness({ handlers }: { handlers: HotkeyHandlers }) {
  useHotkeys(handlers);
  return (
    <div>
      <input aria-label="field" />
      <button type="button">button</button>
      <div role="dialog" tabIndex={-1} data-testid="dialog" />
    </div>
  );
}

describe('useHotkeys', () => {
  it('runs the shortcut for a key, letters in either case', () => {
    const next = vi.fn();
    const chapters = vi.fn();
    render(<Harness handlers={{ next, chapters }} />);
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    fireEvent.keyDown(document.body, { key: 'C' });
    expect(next).toHaveBeenCalledOnce();
    expect(chapters).toHaveBeenCalledOnce();
  });

  it('ignores keys while typing, inside a dialog, with modifiers, and Space on a button', () => {
    const next = vi.fn();
    const playPause = vi.fn();
    const { getByLabelText, getByRole, getByTestId } = render(
      <Harness handlers={{ next, playPause }} />,
    );
    fireEvent.keyDown(getByLabelText('field'), { key: 'ArrowRight' });
    fireEvent.keyDown(getByTestId('dialog'), { key: 'ArrowRight' });
    fireEvent.keyDown(document.body, { key: 'ArrowRight', metaKey: true });
    fireEvent.keyDown(getByRole('button'), { key: ' ' });
    expect(next).not.toHaveBeenCalled();
    expect(playPause).not.toHaveBeenCalled();
    fireEvent.keyDown(getByRole('button'), { key: 'ArrowRight' });
    expect(next).toHaveBeenCalledOnce();
  });
});
