import type { LessonRecipe } from '../../schema';

/**
 * The Sliding Window lesson (ALGORITHM-CATALOG A10), in the pattern shape (docs/patterns.md
 * §2.1). left and right point up at the window's ends from below; the fixed window sums numbers,
 * the variable one finds letters with no repeats.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'sliding-window',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'sliding-window',
      input: { values: ['4', '2', '7', '1', '3', '6'], k: 2 },
    },
    {
      kind: 'say',
      caption:
        'Interview questions rarely name the pattern they need. The clues are in the wording, so learn to **spot** them first.',
    },
    {
      kind: 'say',
      caption:
        'Think **sliding window** when the question asks about a **subarray** or **substring**: items that sit **next to each other**. Words like “of size k”, “longest” or “shortest” are strong hints.',
    },
    {
      kind: 'say',
      caption:
        'The slow way works out every run from scratch. For runs of size k that is **O(n·k)** time, and when the size can change it is **O(n²)** or worse.',
    },
    {
      kind: 'say',
      caption:
        'A sliding window reuses the last run’s work. Each item enters the window once and leaves it once, so the whole pass is **O(n)**.',
    },
    {
      kind: 'say',
      caption:
        'If the items don’t have to be neighbours, such as “any k items”, it isn’t a window problem. Sorting or a heap usually fits instead.',
    },

    { kind: 'chapter', chapterId: 'fixed-window' },
    {
      kind: 'setup',
      structure: 'sliding-window',
      input: { values: ['2', '1', '5', '1', '3', '2', '8', '1'], k: 3 },
    },
    {
      kind: 'say',
      caption:
        'A **sliding window** is a group of neighbouring items that moves along the array, one step at a time.',
    },
    {
      kind: 'say',
      caption:
        'Which 3 neighbouring items have the biggest sum? Adding up every window from scratch takes **O(n·k)** time, where k is the window size.',
    },
    { kind: 'trace', operation: 'sliding-window.maxSum' },
    {
      kind: 'say',
      caption:
        'Each slide added one new item and removed one old item. That is only two reads, no matter how big k is. So the whole search takes **O(n)** time.',
    },

    { kind: 'chapter', chapterId: 'variable-window' },
    {
      kind: 'setup',
      structure: 'sliding-window',
      input: { values: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'] },
    },
    {
      kind: 'say',
      caption:
        'A window can also change size. Let’s find the longest run of letters that has **no repeats**.',
    },
    { kind: 'trace', operation: 'sliding-window.longestUnique' },
    {
      kind: 'say',
      caption:
        'The window **grew** on the right until a letter repeated. Then it **shrank** from the left until it had moved past the earlier copy of that letter.',
    },

    { kind: 'chapter', chapterId: 'expand-shrink' },
    {
      kind: 'setup',
      structure: 'sliding-window',
      input: { values: ['p', 'w', 'w', 'k', 'e', 'w'] },
    },
    {
      kind: 'say',
      caption:
        'When the earlier copy is further inside the window, the window shrinks by several items at once.',
    },
    { kind: 'trace', operation: 'sliding-window.longestUnique' },
    {
      kind: 'say',
      caption:
        '**left** and **right** only ever move forwards. Each item enters the window once and leaves it once, so this takes **O(n)** time.',
    },
    {
      kind: 'say',
      caption:
        'A set stores the letters inside the window, so each check for a repeat takes O(1) time. Checking every possible run instead would take O(n²) time.',
    },

    { kind: 'chapter', chapterId: 'window-max' },
    {
      kind: 'setup',
      structure: 'sliding-window',
      input: { values: ['1', '3', '2', '5', '4', '2', '6', '1'], k: 3 },
    },
    {
      kind: 'say',
      caption:
        'What is the biggest item in each window of 3? Scanning every window from scratch would take **O(n·k)** time.',
    },
    {
      kind: 'say',
      caption:
        'A **deque** keeps the items that could still be the maximum. If a newer item is bigger than an older one, the older item can never be the maximum again, so it is removed.',
    },
    { kind: 'trace', operation: 'sliding-window.windowMax' },
    {
      kind: 'say',
      caption:
        'The values in the deque always get smaller from front to back. So the front of the deque is always the maximum of the window.',
    },
    {
      kind: 'say',
      caption:
        'This is called a **monotonic deque**. It finds the maximum of every window in O(n) time in total.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'Every window solution has the same shape: move **right** one step to add an item, **shrink** from the left while the window breaks the rule, then **record** the answer.',
    },
    {
      kind: 'say',
      caption:
        'Only the rule and what you keep change. A fixed window keeps a sum, and shrinks once it holds more than k items.',
    },
    {
      kind: 'say',
      caption:
        'A no-repeats window keeps a set of letters, and shrinks while the new letter is already in it.',
    },
    {
      kind: 'say',
      caption:
        'Shrink with a **while**, not an if, because one step may not be enough. And record a fixed window’s answer only once it holds k items.',
    },
    {
      kind: 'say',
      caption:
        'Off by one is easy here: a window of k that ends at right starts at **right − k + 1**.',
    },
    { kind: 'say', caption: 'Try your own numbers and words in the **Sandbox**.' },
  ],
};
