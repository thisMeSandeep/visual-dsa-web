import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './button';
import { Dialog } from './dialog';
import { IconButton } from './icon-button';
import { OptionTile } from './option-tile';
import { ProgressBar } from './progress-bar';
import { QuizCard } from './quiz-card';
import { SegmentedControl } from './segmented-control';
import { Switch } from './switch';
import { TextField } from './text-field';
import { TooltipProvider } from './tooltip';
import { TopicCard } from './topic-card';

const withTooltips = (ui: React.ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);

describe('Button', () => {
  it('is a button for actions and a link for navigation', () => {
    const onClick = vi.fn();
    render(<Button label="Pop" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pop' }));
    expect(onClick).toHaveBeenCalledOnce();
    render(<Button label="Tokens" href="/dev/tokens" />);
    expect(screen.getByRole('link', { name: 'Tokens' }).getAttribute('href')).toBe('/dev/tokens');
  });
});

describe('IconButton', () => {
  it('is named by its label and reports a toggle state only when it is a toggle', () => {
    withTooltips(
      <>
        <IconButton icon="bookmark" label="Bookmark" active />
        <IconButton icon="close" label="Close" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Bookmark' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(screen.getByRole('button', { name: 'Close' }).hasAttribute('aria-pressed')).toBe(false);
  });
});

describe('SegmentedControl', () => {
  it('reports the chosen value with its own type', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Speed"
        value={1}
        onChange={onChange}
        options={[
          { value: 1, label: '1×' },
          { value: 2, label: '2×' },
        ]}
      />,
    );
    expect(screen.getByRole('radio', { name: '1×' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('radio', { name: '2×' }));
    expect(onChange).toHaveBeenCalledWith(2);
  });
});

describe('Switch', () => {
  it('toggles from its label', () => {
    function Harness() {
      const [on, setOn] = useState(false);
      return <Switch label="Sound" checked={on} onCheckedChange={setOn} />;
    }
    render(<Harness />);
    fireEvent.click(screen.getByText('Sound'));
    expect(screen.getByRole('switch', { name: 'Sound' }).getAttribute('aria-checked')).toBe('true');
  });
});

describe('TextField', () => {
  it('is labelled, and its error is read with it', () => {
    render(<TextField label="Value" error="Enter a whole number." />);
    const input = screen.getByLabelText('Value');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const describedBy = input.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(describedBy)?.textContent).toBe('Enter a whole number.');
  });
});

describe('ProgressBar', () => {
  it('clamps its value', () => {
    render(<ProgressBar value={1.4} label="Done" />);
    expect(screen.getByRole('progressbar', { name: 'Done' }).getAttribute('aria-valuenow')).toBe(
      '1',
    );
  });
});

describe('OptionTile', () => {
  it('says the result and ignores presses once answered, staying focusable', () => {
    const onSelect = vi.fn();
    render(<OptionTile text="O(1)" layout="value" state="correct" disabled onSelect={onSelect} />);
    const tile = screen.getByRole('button', { name: /^O\(1\),? ?,? correct answer$/ });
    fireEvent.click(tile);
    expect(onSelect).not.toHaveBeenCalled();
    expect(tile.hasAttribute('disabled')).toBe(false);
  });
});

describe('cards', () => {
  it('read as one link with the status in words', () => {
    render(
      <>
        <TopicCard
          topicId="stack"
          title="Stack"
          summary="Last in, first out."
          subtitle="6 chapters"
          glyph="stack"
          category="linear"
          status={{ kind: 'progress', done: 2, total: 6 }}
          href="/stack"
        />
        <QuizCard
          topicId="queue"
          title="Queue"
          glyph="queue"
          category="linear"
          questions={1}
          href="/queue"
        />
      </>,
    );
    expect(
      screen.getByRole('link', { name: 'Stack, 6 chapters, 2 of 6 chapters done' }),
    ).toBeDefined();
    expect(
      screen.getByRole('link', { name: 'Queue quiz, 1 question, not tried yet' }),
    ).toBeDefined();
  });
});

describe('Dialog', () => {
  it('opens from its trigger and closes with Escape', () => {
    render(
      <Dialog title="Shortcuts" trigger={<Button label="Open" />}>
        <p>Body</p>
      </Dialog>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog', { name: 'Shortcuts' })).toBeDefined();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
