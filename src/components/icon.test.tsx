import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TOPIC_IDS, TOPICS } from '@/content/registry';

import { Icon } from './icon';
import { ICON_NAMES } from './icons';
import { TopicArt } from './topic-art';
import { DRAWINGS } from './topic-art/drawings';
import { GLYPH_NAMES, TopicGlyph } from './topic-glyph';

describe('Icon', () => {
  it.each(ICON_NAMES)('renders "%s"', (name) => {
    const { container } = render(<Icon name={name} />);
    expect(container.querySelector('svg path')).not.toBeNull();
  });

  it('is announced with its label when it carries meaning', () => {
    render(<Icon name="done" tone="success" label="Completed" />);
    expect(screen.getByRole('img', { name: 'Completed' })).toBeDefined();
  });

  it('is hidden from screen readers when decorative', () => {
    render(<Icon name="play" />);
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('TopicGlyph', () => {
  it.each(TOPICS.map((topic) => [topic.id, topic.glyph]))('%s has its glyph (%s)', (_, glyph) => {
    expect(GLYPH_NAMES).toContain(glyph);
  });

  it.each(GLYPH_NAMES)('renders "%s" in the category colour', (glyph) => {
    const { container } = render(<TopicGlyph glyph={glyph} category="linear" />);
    expect(container.querySelector('svg')?.getAttribute('stroke')).toBe('var(--color-cat-linear)');
  });
});

describe('TopicArt', () => {
  it.each(TOPIC_IDS)('has a drawing for %s', (topicId) => {
    expect(DRAWINGS[topicId]).toBeDefined();
  });

  it('draws a topic with the category accent', () => {
    const { container } = render(<TopicArt topicId="stack" category="linear" glyph="stack" />);
    expect(container.textContent).toContain('LIFO');
    expect(container.innerHTML).toContain('var(--color-cat-linear)');
  });

  it('falls back to the glyph for a topic without a drawing', () => {
    const { container } = render(<TopicArt topicId="trie" category="trees" glyph="stack" />);
    expect(container.textContent).not.toContain('LIFO');
    expect(container.querySelector('svg')).not.toBeNull();
  });
});
