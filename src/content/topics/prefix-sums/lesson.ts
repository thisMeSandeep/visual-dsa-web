import type { LessonRecipe } from '../../schema';

/**
 * The Prefix Sums lesson (docs/patterns.md PT-4), in the pattern shape (§2.1): the clues, the
 * running totals, range sums in one subtraction, counting subarrays with a map of totals, then
 * the template and its three pitfalls. The prefix row sits under the array.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'prefix-sums',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    { kind: 'setup', structure: 'prefix-sums', input: { values: ['3', '1', '4', '2', '5'] } },
    {
      kind: 'say',
      caption:
        'Some questions ask for the **sum of a range** again and again, or for **subarrays** with a given sum. Those are the clues for **prefix sums**.',
    },
    {
      kind: 'say',
      caption:
        'Adding up a range by walking through it takes O(n) each time. Answer q questions that way and it costs **O(n·q)**.',
    },
    {
      kind: 'say',
      caption:
        'Prefix sums spend one pass on running totals, **O(n)**. After that, every range sum is a single subtraction: **O(1)**.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “sum from i to j”, “many queries”, or “subarrays that sum to k”, especially with **negative** numbers, where a sliding window can’t work.',
    },

    { kind: 'chapter', chapterId: 'running-totals' },
    {
      kind: 'say',
      caption:
        'Each cell of the prefix row holds the total of everything **before** its index. So it starts with 0, and it has one more cell than the array.',
    },
    { kind: 'trace', operation: 'prefix-sums.build' },
    {
      kind: 'say',
      caption:
        'Each cell is the one before it plus one number. One pass: **O(n)** time, and **O(n)** space for the row.',
    },

    { kind: 'chapter', chapterId: 'range-sum' },
    {
      kind: 'say',
      caption:
        'What do indices 1 to 3 add up to? Instead of walking through 1, 4 and 2, read two cells of the prefix row.',
    },
    { kind: 'trace', operation: 'prefix-sums.rangeSum', input: { left: 1, right: 3 } },
    {
      kind: 'say',
      caption:
        'prefix[r + 1] holds everything up to and including r. Taking away prefix[l] removes everything before l. What’s left is l to r.',
    },
    {
      kind: 'say',
      caption:
        'Mind the **+ 1**: prefix[r] stops just before r, so it would leave out the last number. The leading 0 makes ranges from index 0 work too.',
    },

    { kind: 'chapter', chapterId: 'subarray-k' },
    {
      kind: 'setup',
      structure: 'prefix-sums',
      input: { values: ['1', '2', '-1', '2', '1'] },
    },
    {
      kind: 'say',
      caption:
        'How many **subarrays** (runs of neighbours) add up to **3**? The −1 rules out a sliding window: adding a number can make the sum smaller.',
    },
    { kind: 'trace', operation: 'prefix-sums.countK', input: { value: 3 } },
    {
      kind: 'say',
      caption:
        'A subarray from j to i sums to k when prefix[i + 1] − prefix[j] = k. So for each total, ask the map how often total − k came up before.',
    },
    {
      kind: 'say',
      caption:
        'One pass with one lookup per number: **O(n)** time and **O(n)** space, instead of checking all n² subarrays.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: keep a running total. For range sums, store every total and subtract two. For counting, look up total − k in a map, then store the total.',
    },
    {
      kind: 'say',
      caption:
        'Three pitfalls. Without the **leading 0**, ranges from index 0 break. Using prefix[r] instead of **prefix[r + 1]** loses the last number.',
    },
    {
      kind: 'say',
      caption:
        'And seed the map with **0 → 1** before you start. Without it, a subarray that starts at index 0 is never counted.',
    },
    {
      kind: 'say',
      caption:
        'Prefix sums suit numbers that don’t change. If one changes, every total after it must be rebuilt.',
    },
    { kind: 'say', caption: 'Try your own numbers, negatives too, in the **Sandbox**.' },
  ],
};
