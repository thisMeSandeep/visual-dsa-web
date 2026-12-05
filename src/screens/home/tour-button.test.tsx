import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TourButton } from './tour-button';

// The real player is Video.js, which needs a browser's media elements; the dialog is what's tested.
vi.mock('./tour-player', () => ({ TourPlayer: () => <div data-testid="tour-player" /> }));

describe('TourButton', () => {
  it('opens the tour in a dialog, and closing it removes the player', async () => {
    render(<TourButton />);
    const button = screen.getByRole('button', { name: 'Watch the tour' });
    expect(screen.queryByTestId('tour-player')).toBeNull();

    fireEvent.click(button);
    expect(await screen.findByRole('dialog', { name: 'A quick tour of Visual DSA' })).toBeDefined();
    expect(await screen.findByTestId('tour-player')).toBeDefined();

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    await vi.waitFor(() => expect(screen.queryByTestId('tour-player')).toBeNull());
    await vi.waitFor(() => expect(document.activeElement).toBe(button));
  });
});
