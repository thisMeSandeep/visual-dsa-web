import type { LessonRecipe } from '../../schema';

/**
 * The Modified Binary Search lesson (docs/patterns.md PT-8), in the pattern shape (§2.1): the
 * clues, which half of a rotated array is sorted, searching it, finding a peak, searching on the
 * answer (candidate capacities as the array, a row marking each one checked), then the template.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'modified-binary-search',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'rotated-search',
      input: { values: ['0', '1', '2', '4', '5', '6', '7'], rotation: 3 },
    },
    {
      kind: 'say',
      caption:
        'Binary search needs a sorted array, but its real trick is smaller: one check that rules out half of what’s left. That works on more than sorted arrays.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “sorted, then rotated”, “find a peak”, or “the smallest X that still works”, with O(log n) expected. Any yes/no question that flips once can be halved.',
    },
    {
      kind: 'say',
      caption:
        'Finding the first or last of several equal values is already in **Binary Search**: keep a match and look on. This topic is about the other twists.',
    },

    { kind: 'chapter', chapterId: 'which-half' },
    {
      kind: 'say',
      caption:
        'This array was sorted, then rotated three places: it rises to 7, drops to 0, and rises again. It isn’t sorted, but it is two sorted runs.',
    },
    { kind: 'trace', operation: 'rotated-search.whichHalf' },
    {
      kind: 'say',
      caption:
        'The drop is in one half or the other, never both. So comparing the ends of a half with mid always finds one half that’s fully sorted.',
    },

    { kind: 'chapter', chapterId: 'rotated' },
    {
      kind: 'say',
      caption:
        'In a sorted half, “is the target in here?” is just two comparisons with its ends. If yes, keep that half. If not, keep the other one.',
    },
    { kind: 'trace', operation: 'rotated-search.search', input: { value: '0' } },
    {
      kind: 'say',
      caption:
        'Each check still throws half away: **O(log n)**. It needs different values: with repeats, a[low] = a[mid] can’t tell which half is sorted.',
    },

    { kind: 'chapter', chapterId: 'peak' },
    {
      kind: 'setup',
      structure: 'find-peak',
      input: { values: ['1', '3', '5', '4', '2', '6', '1'] },
    },
    {
      kind: 'say',
      caption:
        'A **peak** is an item no smaller than its neighbours. Past the ends counts as lower, so every array has one. This one isn’t sorted at all.',
    },
    { kind: 'trace', operation: 'find-peak.findPeak' },
    {
      kind: 'say',
      caption:
        'Compare mid with the item after it, and walk uphill. A climb has to top out somewhere before the end, so a peak is always on the uphill side.',
    },

    { kind: 'chapter', chapterId: 'answer' },
    {
      kind: 'setup',
      structure: 'ship-capacity',
      input: { weights: ['2', '3', '1', '2', '4'], days: 3 },
    },
    {
      kind: 'say',
      caption:
        'Ship these weights, in order, within 3 days. What’s the smallest daily capacity that does it? The weights aren’t what you search: the **answers** are.',
    },
    {
      kind: 'say',
      caption:
        'If a capacity works, any bigger one works too. So the candidates split into “doesn’t work” then “works”, and binary search finds where it flips.',
    },
    { kind: 'trace', operation: 'ship-capacity.shipCapacity' },
    {
      kind: 'say',
      caption:
        'Each check loads every weight, O(n), and there are O(log range) checks. Trying every capacity in turn would take O(n × range).',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: find a range that holds the answer, and a check that says yes or no and flips only once. Halve the range by checking mid.',
    },
    {
      kind: 'say',
      caption:
        'For “the smallest that works”, use **low < high**, keep mid when it works (high = mid), and skip it when it doesn’t (low = mid + 1). They meet on the answer.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: high = mid with low <= high loops for ever. And make sure the range holds the answer: here, from the heaviest weight up to the total.',
    },
    { kind: 'say', caption: 'Try your own arrays, rotations and weights in the **Sandbox**.' },
  ],
};
