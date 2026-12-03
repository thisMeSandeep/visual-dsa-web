import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TOPIC_IDS, TOPIC_REFERENCES } from '@/content/registry';

import { ReferenceSheet } from './reference-sheet';

describe('ReferenceSheet', () => {
  it('shows every tab as a section, with bold terms and mono complexities', () => {
    const reference = TOPIC_REFERENCES.stack!;
    const { container } = render(<ReferenceSheet reference={reference} />);
    for (const tab of reference.tabs) {
      expect(screen.getByRole('heading', { name: tab.title })).toBeDefined();
    }
    expect(container.querySelector('strong')?.textContent).toBe('LIFO');
    expect(container.querySelector('td.font-mono')?.textContent).toMatch(/^O\(/);
  });

  it.each(TOPIC_IDS)('renders %s without a crash', (topicId) => {
    const reference = TOPIC_REFERENCES[topicId];
    if (reference) render(<ReferenceSheet reference={reference} />);
  });
});
