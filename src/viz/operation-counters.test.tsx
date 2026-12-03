import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { OperationCounters } from './operation-counters';

const zero = { comparisons: 0, reads: 0, writes: 0, swaps: 0 };

describe('OperationCounters', () => {
  it('shows counts above zero and marks the ones that changed on this step', () => {
    render(
      <OperationCounters
        counters={{ ...zero, comparisons: 3, reads: 2 }}
        previous={{ ...zero, comparisons: 2, reads: 2 }}
      />,
    );
    expect(screen.getByText('comparisons 3').className).toContain('text-signal-ink');
    expect(screen.getByText('reads 2').className).toContain('text-ink-2');
    expect(screen.queryByText(/writes/)).toBeNull();
  });
});
