import type { LessonRecipe } from '../../schema';

/**
 * The Merge Intervals lesson (docs/patterns.md PT-13), in the pattern shape (§2.1): the clues, why
 * sorting comes first, merging, inserting into a list that's already tidy, sweeping through time
 * to count rooms, choosing the most that don't overlap, then the template.
 *
 * BUSY has one of each case for the merge: an overlap (1–4, 3–5), a gap, and one inside another
 * (8–9 in 7–11). In CLASHES, the meeting that starts first is the long one, so choosing by start
 * would keep fewer.
 */
const BUSY = {
  intervals: [
    [7, 11],
    [1, 4],
    [8, 9],
    [3, 5],
    [12, 14],
  ],
};
const TIDY = {
  intervals: [
    [1, 3],
    [5, 7],
    [8, 10],
    [12, 14],
  ],
  added: [6, 9],
};
const MEETINGS = {
  intervals: [
    [2, 7],
    [8, 10],
    [1, 4],
    [4, 6],
    [3, 5],
  ],
};
const CLASHES = {
  intervals: [
    [1, 8],
    [2, 4],
    [3, 6],
    [5, 7],
    [7, 10],
    [9, 12],
  ],
};

// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'merge-intervals',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    { kind: 'setup', structure: 'merge-intervals', input: BUSY },
    {
      kind: 'say',
      caption:
        'An **interval** has a start and an end, like a meeting from 1 to 4. Here each one is a bar over a number line.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “**start and end times**”, “**overlapping**”, “merge the ranges”, “how many **rooms**?” or “the most you can **attend**”.',
    },
    {
      kind: 'say',
      caption:
        'Two intervals overlap when each one starts before the other ends. The slow way checks that for every pair: **O(n²)**.',
    },
    {
      kind: 'say',
      caption:
        'The pattern is to **sort** first, then make one pass from left to right: **O(n log n)**.',
    },

    { kind: 'chapter', chapterId: 'sort-first' },
    { kind: 'trace', operation: 'merge-intervals.sort' },
    {
      kind: 'say',
      caption:
        'Why is it enough? Once one interval starts after another has **ended**, so does everything below it. There’s no need to look back.',
    },

    { kind: 'chapter', chapterId: 'merging' },
    {
      kind: 'say',
      caption:
        '**Merging** joins the ones that overlap into one. Keep a merged list, and compare each interval only with the **last** one in it.',
    },
    { kind: 'trace', operation: 'merge-intervals.merge' },
    {
      kind: 'say',
      caption:
        '8–9 is why you take the **later** end. Copying its end, 9, would have cut 7–11 short.',
    },
    {
      kind: 'say',
      caption:
        'What about 1–4 and 4–6, which only **touch**? Here they’re joined. Some problems keep them apart, so check which yours wants.',
    },

    { kind: 'chapter', chapterId: 'inserting' },
    { kind: 'setup', structure: 'insert-interval', input: TIDY },
    {
      kind: 'say',
      caption:
        'This list is already sorted, with no overlaps. Add **6–9** and keep it that way. Sorting it all again would be wasted work.',
    },
    {
      kind: 'say',
      caption:
        'Every interval in the list is one of three things: **before** the new one, **overlapping** it, or **after** it. They come in that order.',
    },
    { kind: 'trace', operation: 'insert-interval.insert' },

    { kind: 'chapter', chapterId: 'rooms' },
    { kind: 'setup', structure: 'meeting-rooms', input: MEETINGS },
    {
      kind: 'say',
      caption:
        'These are meetings. What’s the **fewest rooms** that can hold them all? It’s the most meetings going on at the same time.',
    },
    { kind: 'trace', operation: 'meeting-rooms.rooms' },
    {
      kind: 'say',
      caption:
        '1–4 ended just as 4–6 started, so they shared a room. That’s why ends are handled **before** starts at the same time.',
    },
    {
      kind: 'say',
      caption:
        'The code only needs a **count** of rooms in use: one more at each start, one fewer at each end. The answer is the highest it gets.',
    },

    { kind: 'chapter', chapterId: 'most' },
    { kind: 'setup', structure: 'most-intervals', input: CLASHES },
    {
      kind: 'say',
      caption:
        'Now there’s only **one room**. What’s the most meetings it can hold, with no two overlapping?',
    },
    {
      kind: 'say',
      caption:
        'Taking whichever starts first is tempting, but 1–8 would block almost everything. What matters is how soon the room is **free again**.',
    },
    { kind: 'trace', operation: 'most-intervals.keep' },
    {
      kind: 'say',
      caption:
        'Why is this safe? Swap the first meeting of any best answer for the one that **ends first**, and the rest still fit.',
    },
    {
      kind: 'say',
      caption:
        'Taking the best-looking choice each time and never going back is called a **greedy** approach.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: **sort**, keep the one thing that matters so far, and compare each interval with it.',
    },
    {
      kind: 'say',
      caption:
        'To join or insert, sort by **start**. To keep the most, sort by **end**. To count how many at once, sort the starts and the ends **separately**.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: forgetting to sort, taking the new end instead of the **later** one, and mixing up < and ≤ when two intervals only touch.',
    },
    {
      kind: 'say',
      caption:
        'The sort costs **O(n log n)** and the pass O(n). If the list comes sorted, the whole thing is **O(n)**.',
    },
    { kind: 'say', caption: 'Type your own intervals and try all four in the **Sandbox**.' },
  ],
};
