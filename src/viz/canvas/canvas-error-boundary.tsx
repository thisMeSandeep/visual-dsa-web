'use client';

import { Component, type ReactNode } from 'react';

import { Button } from '@/components/button';

type Props = {
  children: ReactNode;
  /** Back to a step that draws, e.g. the lesson's first step. */
  onRestart?: () => void;
};

/**
 * Keeps a drawing failure inside the canvas: the caption and controls around it keep working,
 * and Restart tries again from a known step.
 */
export class CanvasErrorBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        role="alert"
        className="flex size-full flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <p className="text-body text-ink-2">This step couldn’t be drawn.</p>
        <Button
          label="Restart"
          variant="tinted"
          size="compact"
          onClick={() => {
            this.props.onRestart?.();
            this.setState({ failed: false });
          }}
        />
      </div>
    );
  }
}
