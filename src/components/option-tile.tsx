import { Icon } from './icon';

export type OptionState = 'idle' | 'correct' | 'wrong' | 'faded';

/**
 * - `value`: a short mono answer (O(1), 42), large and centred, two to a row.
 * - `word`: a short word answer (True, False), large and centred, two to a row.
 * - `text`: a sentence, left-aligned, one per row.
 */
export type OptionLayout = 'value' | 'word' | 'text';

const STATE_CLASS: Record<OptionState, string> = {
  idle: 'border-control border-line-strong bg-surface-raised',
  correct: 'border-2 border-success bg-success-soft',
  wrong: 'border-2 border-danger bg-danger-soft',
  faded: 'border-control border-line-strong bg-surface-raised opacity-50',
};

const STATE_TEXT: Record<OptionState, string> = {
  idle: '',
  correct: 'correct answer',
  wrong: 'your answer, wrong',
  faded: '',
};

const LAYOUT_CLASS: Record<OptionLayout, string> = {
  text: 'min-h-14 gap-3 px-4 py-3 text-left text-body',
  value: 'relative h-23 justify-center px-3 font-mono text-value-xl font-bold tabular-nums',
  word: 'relative h-23 justify-center px-3 text-headline font-bold',
};

export type OptionTileProps = {
  text: string;
  state: OptionState;
  layout: OptionLayout;
  onSelect?: () => void;
  /**
   * After answering, tiles stop responding but stay focusable, so a screen reader can still read
   * which answer was right.
   */
  disabled?: boolean;
  /** The number key that picks it, shown from md up (where there's a keyboard). */
  keyHint?: string;
  className?: string;
};

/** One answer in a quiz. */
export function OptionTile({
  text,
  state,
  layout,
  onSelect,
  disabled = false,
  keyHint,
  className = '',
}: OptionTileProps) {
  const badge =
    state === 'correct' ? (
      <Icon name="done" size="sm" tone="success" />
    ) : state === 'wrong' ? (
      <Icon name="incorrect" size="sm" tone="danger" />
    ) : null;
  const spoken = STATE_TEXT[state];
  return (
    <button
      type="button"
      aria-disabled={disabled || undefined}
      aria-keyshortcuts={keyHint}
      onClick={disabled ? undefined : onSelect}
      className={`pressable tint flex items-center rounded-lg text-ink aria-disabled:cursor-default ${STATE_CLASS[state]} ${LAYOUT_CLASS[layout]} ${className}`}
    >
      {keyHint ? (
        <kbd
          aria-hidden
          className={`hidden font-mono text-index font-medium text-muted md:block ${
            layout === 'text' ? '' : 'absolute top-2.5 left-3'
          }`}
        >
          {keyHint}
        </kbd>
      ) : null}
      <span className={layout === 'text' ? 'flex-1' : undefined}>{text}</span>
      {spoken ? <span className="sr-only">, {spoken}</span> : null}
      {badge ? (
        <span className={layout === 'text' ? 'flex' : 'absolute top-2.5 right-2.5 flex'}>
          {badge}
        </span>
      ) : null}
    </button>
  );
}
