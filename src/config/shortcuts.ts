/**
 * Lesson, sandbox and quiz keyboard shortcuts (W-101). `keys` are KeyboardEvent.key values (letters lower-case;
 * Shift and Caps Lock are ignored for them); `label` is how the key is shown in tooltips and the
 * shortcuts dialog. A shortcut works only on screens that give it an action.
 */
export const shortcuts = {
  prev: { keys: ['ArrowLeft'], label: '←', description: 'Previous step' },
  next: { keys: ['ArrowRight'], label: '→', description: 'Next step' },
  playPause: { keys: [' '], label: 'Space', description: 'Play or pause' },
  slower: { keys: ['['], label: '[', description: 'Slower' },
  faster: { keys: [']'], label: ']', description: 'Faster' },
  first: { keys: ['Home'], label: 'Home', description: 'First step' },
  last: { keys: ['End'], label: 'End', description: 'Last step' },
  chapters: { keys: ['c'], label: 'C', description: 'Chapters' },
  code: { keys: ['k'], label: 'K', description: 'Show or hide the code' },
  reference: { keys: ['r'], label: 'R', description: 'Reference sheet' },
  legend: { keys: ['l'], label: 'L', description: 'Colour legend' },
  undo: { keys: ['u'], label: 'U', description: 'Undo the last change' },
  remove: {
    keys: ['Delete', 'Backspace'],
    label: 'Delete',
    description: 'Delete the selected node or edge',
  },
  /** The grid editor's, while the grid has focus; everywhere else these keys play and step. */
  gridMove: {
    keys: ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'],
    label: '← ↑ ↓ →',
    description: 'Move around the grid, once it has focus',
  },
  gridPaint: {
    keys: [' ', 'Enter'],
    label: 'Space',
    description: 'Change the cell you’re on, in the grid',
  },
  deselect: { keys: ['Escape'], label: 'Esc', description: 'Clear the selection' },
  help: { keys: ['?'], label: '?', description: 'Keyboard shortcuts' },
  answer: { keys: ['1', '2', '3', '4'], label: '1–4', description: 'Pick an answer' },
  continue: { keys: ['Enter'], label: 'Enter', description: 'Continue to the next question' },
} as const satisfies Record<
  string,
  { keys: readonly string[]; label: string; description: string }
>;

export type ShortcutId = keyof typeof shortcuts;
