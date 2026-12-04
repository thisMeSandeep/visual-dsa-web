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
        'A **deque** (pronounced “deck”) is a double-ended queue. Items can be added or removed at the **front** or at the **back**.',
    },
    { kind: 'trace', operation: 'deque.peekFront' },
    { kind: 'trace', operation: 'deque.peekBack' },
    {
      kind: 'say',
      caption:
        'If you only use one end of a deque, it behaves like a **stack**. If you add items at the back and remove them from the front, it behaves like a **queue**.',
    },

    { kind: 'chapter', chapterId: 'push-pop' },
    { kind: 'trace', operation: 'deque.pushBack', input: { value: '9' } },
    { kind: 'trace', operation: 'deque.pushFront', input: { value: '1' } },
    { kind: 'trace', operation: 'deque.popBack' },
    { kind: 'trace', operation: 'deque.popFront' },
    {
      kind: 'say',
      caption:
        'Each of these operations only changes one index and one slot. So adding and removing at either end takes **O(1)** time.',
    },

    { kind: 'chapter', chapterId: 'circular-buffer' },
    { kind: 'setup', structure: 'deque', input: { values: ['5', '8'] } },
    {
      kind: 'say',
      caption: 'Here the front is at slot 0. Where can a new item go in front of it?',
    },
    { kind: 'trace', operation: 'deque.pushFront', input: { value: '1' } },
    { kind: 'trace', operation: 'deque.pushFront', input: { value: '4' } },
    {
      kind: 'say',
      caption:
        'The front index moves back one slot using the formula (front − 1 + capacity) mod capacity. When the front is at slot 0, this takes it round to the last slot. No items have to move.',
    },

    { kind: 'chapter', chapterId: 'window-max' },
    { kind: 'setup', structure: 'deque', input: { values: ['3', '2'] } },
    {
      kind: 'say',
      caption:
        'A deque can help find the biggest item in each sliding window. The deque holds the items that could still be the biggest, with the biggest one at the front.',
    },
    {
      kind: 'say',
      caption:
        'The next item is **5**. Any smaller item at the back of the deque can never be the maximum again, because 5 is bigger and will stay in the window longer.',
    },
    {
      kind: 'trace',
      operation: 'deque.popBack',
      captions: {
        '0': 'The back is **2**, smaller than 5.',
        '1': 'Pop **2** from the back, because it can never be the maximum now.',
      },
    },
    {
      kind: 'trace',
      operation: 'deque.popBack',
      captions: {
        '0': 'The back is **3**, also smaller than 5.',
        '1': 'Pop **3** from the back as well.',
      },
    },
    {
      kind: 'trace',
      operation: 'deque.pushBack',
      input: { value: '5' },
      captions: {
        '0': 'Push **5** at the back. It is now also at the front, so it is the maximum of this window.',
      },
    },
    {
      kind: 'say',
      caption:
        'When the front item slides out of the window, pop it from the front. Each item is added once and removed once, so the whole process takes **O(n)** time.',
    },
  ],
};
