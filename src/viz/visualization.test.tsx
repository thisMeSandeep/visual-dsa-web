import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CanvasErrorBoundary } from './canvas/canvas-error-boundary';
import { RENDERERS } from './renderers/registry';
import { StackRenderer } from './renderers/stack/renderer';
import { Visualization } from './visualization';

describe('renderer registry', () => {
  it('maps ids to renderers', () => {
    expect(RENDERERS.stack).toBe(StackRenderer);
  });

  it('fails inside the error boundary for a renderer that doesn’t exist', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <Visualization scene={{ renderer: 'dp-table', elements: [] } as never} label="A table" />,
    );
    expect(screen.getByText('This step couldn’t be drawn.')).toBeDefined();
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
