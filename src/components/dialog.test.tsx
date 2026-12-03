import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SidePanel } from './dialog';

/** A panel opened by state (a shortcut key or a plain button), not by a Radix trigger. */
function Opener() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Chapters
      </button>
      <SidePanel open={open} onOpenChange={setOpen} title="Chapters">
        <p>List</p>
      </SidePanel>
    </>
  );
}

describe('Dialog without a trigger', () => {
  it('returns focus to whatever had it when it opened', async () => {
    render(<Opener />);
    const button = screen.getByRole('button', { name: 'Chapters' });
    button.focus();
    fireEvent.click(button);
    expect(await screen.findByRole('dialog', { name: 'Chapters' })).toBeDefined();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    await vi.waitFor(() => expect(document.activeElement).toBe(button));
  });
});
