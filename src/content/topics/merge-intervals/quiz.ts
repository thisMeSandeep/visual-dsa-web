import type { Quiz } from '../../schema';

/** Merge Intervals quiz (docs/patterns.md PT-13). Each question links to its chapter. */
export const quiz = {
  topicId: 'merge-intervals',
  questions: [
    {
      id: 'which-busy',
      kind: 'multiple-choice',
      prompt:
        'A calendar has a list of events, each with a start and an end. Show the stretches of the day that are busy. Which approach fits best?',
      options: [
        { id: 'merge', text: 'Sort by start, then merge overlaps in one pass' },
        { id: 'window', text: 'A sliding window over the events' },
        { id: 'pairs', text: 'Compare every event with every other' },
        { id: 'hash', text: 'A hash map from start to end' },
      ],
      answer: 'merge',
      explanation:
        '“A start and an end” is the clue, and a busy stretch is a run of events that overlap. Sorting puts those side by side: O(n log n), against O(n²) for every pair.',
      chapterId: 'spot-it',
    },
    {
      id: 'which-platforms',
      kind: 'multiple-choice',
      prompt:
        'You know when each train arrives and leaves. Find the fewest platforms, so that no train has to wait. Which approach fits best?',
      options: [
        { id: 'by-end', text: 'Sort by leaving time and keep what fits' },
        { id: 'sweep', text: 'Sweep the arrivals and departures, counting trains' },
        { id: 'merge', text: 'Merge the overlapping times and count what’s left' },
        { id: 'prefix', text: 'Prefix sums of the waiting times' },
      ],
      answer: 'sweep',
      explanation:
        '“The fewest so none has to wait” is the most trains there at once. Add one at each arrival, take one away at each departure, and keep the highest count. It’s the meeting rooms problem.',
      chapterId: 'rooms',
    },
    {
      id: 'why-sort',
      kind: 'multiple-choice',
      prompt: 'After sorting by start, why is one comparison per interval enough to merge them?',
      options: [
        { id: 'last', text: 'If it misses the last merged one, it misses all the earlier ones' },
        { id: 'lengths', text: 'Sorting puts the longest intervals first' },
        { id: 'ends', text: 'Sorting by start sorts the ends too' },
        { id: 'none', text: 'Sorted intervals never overlap' },
      ],
      answer: 'last',
      explanation:
        'The last merged one reaches furthest to the right so far. If the next interval starts after it ends, it starts after everything before it has ended too.',
      chapterId: 'sort-first',
    },
    {
      id: 'merge-result',
      kind: 'multiple-choice',
      prompt: 'What do these become when you merge the overlapping ones?',
      context: '2–5  9–10  4–7  1–3',
      options: [
        { id: 'two', text: '1–7 and 9–10' },
        { id: 'one', text: '1–10' },
        { id: 'three', text: '1–3, 2–7 and 9–10' },
        { id: 'five', text: '1–5, 4–7 and 9–10' },
      ],
      answer: 'two',
      explanation:
        'Sorted by start: 1–3, 2–5, 4–7, 9–10. The first three chain together into 1–7. Then 9 is after 7, so 9–10 stays on its own.',
      chapterId: 'merging',
    },
    {
      id: 'inside',
      kind: 'multiple-choice',
      prompt: 'The last merged interval is 2–10, and the next one is 4–6. What happens?',
      options: [
        { id: 'stays', text: '2–10 stays as it is' },
        { id: 'shrinks', text: '2–10 becomes 2–6' },
        { id: 'new', text: '4–6 starts a new one' },
        { id: 'splits', text: '2–10 splits into 2–4 and 6–10' },
      ],
      answer: 'stays',
      explanation:
        '4 is before 10, so they overlap. The merged end is the later of the two: max(10, 6) = 10. Taking 6 instead is the classic bug.',
      chapterId: 'merging',
    },
    {
      id: 'insert-cost',
      kind: 'complexity',
      prompt:
        'A list of n intervals is sorted and has no overlaps. How long does inserting one more, and merging it in, take?',
      options: [
        { id: 'n', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'logn', text: 'O(log n)' },
        { id: 'nsq', text: 'O(n²)' },
      ],
      answer: 'n',
      explanation:
        'No sort is needed, so it’s one pass: copy those before, take in those that overlap, copy those after. Building the new list is O(n) on its own.',
      chapterId: 'inserting',
    },
    {
      id: 'insert-grow',
      kind: 'multiple-choice',
      prompt: 'You insert 4–9 into this list. What does the new one grow to?',
      context: '1–2  3–5  8–12  14–15',
      options: [
        { id: 'both', text: '3–12' },
        { id: 'right', text: '4–12' },
        { id: 'left', text: '3–9' },
        { id: 'all', text: '1–15' },
      ],
      answer: 'both',
      explanation:
        'It overlaps 3–5 and 8–12. So it takes the earlier start, 3, and the later end, 12. The new one can grow at both ends.',
      chapterId: 'inserting',
    },
    {
      id: 'rooms-count',
      kind: 'multiple-choice',
      prompt: 'How many rooms do these meetings need?',
      context: '1–5  2–4  4–6  5–8',
      options: [
        { id: 'two', text: '2' },
        { id: 'one', text: '1' },
        { id: 'three', text: '3' },
        { id: 'four', text: '4' },
      ],
      answer: 'two',
      explanation:
        '1–5 and 2–4 run together. 4–6 takes over the room 2–4 leaves at 4, and 5–8 the one 1–5 leaves at 5. There are never more than two at once.',
      chapterId: 'rooms',
    },
    {
      id: 'same-time',
      kind: 'true-false',
      prompt: 'One meeting ends at 4 and another starts at 4. They need two rooms.',
      answer: false,
      explanation:
        'The first is over as the second starts, so they can share. In code, give the room back for every end at or before this start, and only then take one.',
      chapterId: 'rooms',
    },
    {
      id: 'sort-key',
      kind: 'multiple-choice',
      prompt: 'To keep the most intervals that don’t overlap, what should you sort by?',
      options: [
        { id: 'end', text: 'The end, earliest first' },
        { id: 'start', text: 'The start, earliest first' },
        { id: 'length', text: 'The length, shortest first' },
        { id: 'clashes', text: 'The number of overlaps, fewest first' },
      ],
      answer: 'end',
      explanation:
        'The one that ends first leaves the most room for the rest. Going by start can pick a long one that blocks everything. Going by length can pick a short one that blocks two.',
      chapterId: 'most',
    },
    {
      id: 'fewest-removed',
      kind: 'multiple-choice',
      prompt:
        'Out of 8 intervals, the most that don’t overlap is 5. What is the fewest you must remove so that none overlap?',
      options: [
        { id: 'three', text: '3' },
        { id: 'five', text: '5' },
        { id: 'four', text: '4' },
        { id: 'eight', text: '8' },
      ],
      answer: 'three',
      explanation:
        'Keeping the most is the same as removing the fewest: 8 − 5 = 3. Many “fewest to remove” problems turn round like this.',
      chapterId: 'most',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'How long does merging n unsorted intervals take?',
      options: [
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'n', text: 'O(n)' },
        { id: 'nsq', text: 'O(n²)' },
        { id: 'logn', text: 'O(log n)' },
      ],
      answer: 'nlogn',
      explanation:
        'The pass looks at each interval once, O(n). The sort before it is O(n log n), and that’s the bigger of the two.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
