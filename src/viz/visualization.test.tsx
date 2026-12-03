import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RENDERER_IDS } from '@/engine/core/renderer';

import { CanvasErrorBoundary } from './canvas/canvas-error-boundary';
import { PlaceholderRenderer } from './renderers/placeholder';
import { RENDERERS } from './renderers/registry';
import { StackRenderer } from './renderers/stack/renderer';

describe('renderer registry', () => {
  it('has a component for every renderer id, and the real stack renderer', () => {
    for (const id of RENDERER_IDS) expect(RENDERERS[id]).toBeDefined();
    expect(RENDERERS.stack).toBe(StackRenderer);
    expect(RENDERERS.queue).not.toBe(PlaceholderRenderer);
    expect(RENDERERS.tree).not.toBe(PlaceholderRenderer);
  });
});

describe('CanvasErrorBoundary', () => {
  it('keeps a drawing failure inside the canvas and offers Restart', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRestart = vi.fn();
    const Broken = () => {
      throw new Error('bad scene');
    };
    render(
      <CanvasErrorBoundary onRestart={onRestart}>
        <Broken />
      </CanvasErrorBoundary>,
    );
    expect(screen.getByText('This step couldn’t be drawn.')).toBeDefined();
    screen.getByRole('button', { name: 'Restart' }).click();
    expect(onRestart).toHaveBeenCalledOnce();
  });
});
