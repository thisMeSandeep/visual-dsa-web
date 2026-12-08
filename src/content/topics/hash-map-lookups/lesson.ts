import type { LessonRecipe } from '../../schema';

/**
 * The Hash Map Lookups lesson (docs/patterns.md PT-3), in the pattern shape (§2.1): the clues,
 * the idea on the first unique letter, pair sum on unsorted numbers, counting for anagrams, then
 * the template and its pitfalls. The map is the table beside the array.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'hash-map-lookups',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'hash-map-lookups',
      input: { values: ['8', '3', '11', '1', '6'] },
    },
    {
      kind: 'say',
      caption:
        'Interview questions rarely name the pattern they need. The clues are in the wording, so learn to **spot** them first.',
    },
    {
      kind: 'say',
      caption:
        'Think **hash map** when the question asks “have I seen this before?”, “how many of each?”, or for a **pair** in data that **isn’t sorted**.',
    },
    {
      kind: 'say',
      caption:
        'The slow way searches the earlier items again for every item. That is about n² ÷ 2 checks, which is **O(n²)** time.',
    },
    {
      kind: 'say',
      caption:
        'A **hash map** finds a key in about one step. Store each item as you pass it, and every later question is a single lookup: **O(n)** in total.',
    },
    {
      kind: 'say',
      caption:
        'The price is memory. The map can hold every item, so it takes **O(n)** extra space.',
    },

    { kind: 'chapter', chapterId: 'remember' },
    { kind: 'setup', structure: 'hash-map-lookups', input: { word: 'SWISS' } },
    {
      kind: 'say',
      caption:
        'Which letter of SWISS appears only once? Counting each letter by scanning the whole word again would take O(n²) time.',
    },
    { kind: 'trace', operation: 'hash-map-lookups.firstUnique' },
    {
      kind: 'say',
      caption:
        'Two passes over the word: one to count, one to find the first count of 1. Each step is a map lookup, so this is **O(n)** time.',
    },
    {
      kind: 'say',
      caption:
        'The second pass walks the **word**, not the map, so the answer is the **first** unique letter in the word’s order.',
    },

    { kind: 'chapter', chapterId: 'pair-sum' },
    {
      kind: 'setup',
      structure: 'hash-map-lookups',
      input: { values: ['8', '3', '11', '1', '6'] },
    },
    {
      kind: 'say',
      caption:
        'Two Pointers finds a pair with a target sum, but only in a **sorted** array. These numbers aren’t sorted. Which two add up to **9**?',
    },
    { kind: 'trace', operation: 'hash-map-lookups.pairSum', input: { value: '9' } },
    {
      kind: 'say',
      caption:
        'For each number, the map answered one question: have I seen the number that completes it? Each answer took one step, so the search is **O(n)**.',
    },
    {
      kind: 'say',
      caption:
        'Look up **before** you store. Storing first would let a number pair with itself: 4 would “find” 4 for a target of 8.',
    },

    { kind: 'chapter', chapterId: 'counting' },
    { kind: 'setup', structure: 'hash-map-lookups', input: { a: 'LISTEN', b: 'SILENT' } },
    {
      kind: 'say',
      caption:
        'Are LISTEN and SILENT **anagrams**, made of exactly the same letters? Sorting both words would work, in O(n log n) time. Counting is faster.',
    },
    { kind: 'trace', operation: 'hash-map-lookups.anagram' },
    {
      kind: 'say',
      caption:
        'Count the first word’s letters up and the second word’s down. If every count ends at 0, the words match: **O(n)** time.',
    },
    {
      kind: 'say',
      caption:
        'A count that would go below 0 means the second word has a letter the first ran out of. You can stop there.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'Every map solution has the same shape: walk the items once, **look up** what you need in the map, then **store** what later items will need.',
    },
    {
      kind: 'say',
      caption:
        'Only the key and the value change. For pair sum, a number maps to its index. For counting, a letter maps to how often it appears.',
    },
    {
      kind: 'say',
      caption:
        'Watch for two mistakes. Look up before you store, or an item can pair with itself. And check the lengths first when comparing two words.',
    },
    {
      kind: 'say',
      caption:
        'If the input is already **sorted**, two pointers may do the job in O(1) extra space. A map trades that space for speed on unsorted data.',
    },
    { kind: 'say', caption: 'Try your own numbers and words in the **Sandbox**.' },
  ],
};
