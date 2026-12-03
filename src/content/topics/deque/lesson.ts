import type { LessonRecipe } from '../../schema';

/**
 * The Deque lesson (ALGORITHM-CATALOG L7). The queue's circular buffer, with pushes and pops at
 * both ends; the third chapter wraps the front back past slot 0. The last chapter replays the
 * deque moves the sliding-window maximum makes (the full algorithm is in the Sliding Window topic).
 */
// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'deque',
  segments: [
    { kind: 'chapter', chapterId: 'both-ends' },
    { kind: 'setup', structure: 'deque', input: { values: ['5', '8', '3'], head: 1 } },
    {
      kind: 'say',
      caption:
        'A **deque** (say “deck”) is a double-ended queue: items can join or leave at the **front** or the **back**.',
    },
    { kind: 'trace', operation: 'deque.peekFront' },
    { kind: 'trace', operation: 'deque.peekBack' },
    {
      kind: 'say',
      caption:
        'Use only one end and it’s a **stack**; add at the back and take from the front, a **queue**.',
    },

    { kind: 'chapter', chapterId: 'push-pop' },
    { kind: 'trace', operation: 'deque.pushBack', input: { value: '9' } },
    { kind: 'trace', operation: 'deque.pushFront', input: { value: '1' } },
    { kind: 'trace', operation: 'deque.popBack' },
    { kind: 'trace', operation: 'deque.popFront' },
    {
      kind: 'say',
      caption: 'Each one changes an index and a slot, nothing else: **O(1)** at both ends.',
    },

    { kind: 'chapter', chapterId: 'circular-buffer' },
    { kind: 'setup', structure: 'deque', input: { values: ['5', '8'] } },
    {
      kind: 'say',
      caption: 'Here the front is at slot 0. Where can an item go in front of it?',
    },
    { kind: 'trace', operation: 'deque.pushFront', input: { value: '1' } },
    { kind: 'trace', operation: 'deque.pushFront', input: { value: '4' } },
    {
      kind: 'say',
      caption:
        'The front index steps back with (front − 1 + capacity) mod capacity: slot 0 wraps to the last. Nothing shifts.',
    },

    { kind: 'chapter', chapterId: 'window-max' },
    { kind: 'setup', structure: 'deque', input: { values: ['3', '2'] } },
    {
      kind: 'say',
      caption:
        'For the biggest item in each sliding window, a deque holds the candidates, biggest at the front.',
    },
    {
      kind: 'say',
      caption:
        'The next item is **5**. Anything smaller at the back can never be the maximum again.',
    },
    {
      kind: 'trace',
      operation: 'deque.popBack',
      captions: {
        '0': 'The back is **2**, smaller than 5.',
        '1': 'Pop **2** from the back: it can’t win now.',
      },
    },
    {
      kind: 'trace',
      operation: 'deque.popBack',
      captions: { '0': 'The back is **3**, also smaller than 5.', '1': 'Pop **3** too.' },
    },
    {
      kind: 'trace',
      operation: 'deque.pushBack',
      input: { value: '5' },
      captions: { '0': 'Push **5** at the back. It’s also the front: the window’s maximum.' },
    },
    {
      kind: 'say',
      caption:
        'When the front slides out of the window, pop it from the front. Each item goes in and out once: **O(n)**.',
    },
  ],
};
