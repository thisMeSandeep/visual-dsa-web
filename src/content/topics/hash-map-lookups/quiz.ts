import type { Quiz } from '../../schema';

/** Hash Map Lookups quiz (docs/patterns.md PT-3). Each question links to its chapter. */
export const quiz = {
  topicId: 'hash-map-lookups',
  questions: [
    {
      id: 'which-duplicate',
      kind: 'multiple-choice',
      prompt:
        'Does a list of user ids, in no particular order, contain any id twice? Which approach fits best?',
      options: [
        { id: 'set', text: 'Remember each id in a hash set as you go' },
        { id: 'two-ends', text: 'Two pointers from both ends' },
        { id: 'window', text: 'A sliding window' },
        { id: 'nested', text: 'Compare every pair of ids' },
      ],
      answer: 'set',
      explanation:
        '“Have I seen this before?” is the clue. One pass with a set: O(n) time. Comparing every pair takes O(n²).',
      chapterId: 'spot-it',
    },
    {
      id: 'which-pair-unsorted',
      kind: 'multiple-choice',
      prompt:
        'Prices arrive in no order. Find two that add up exactly to a budget, as fast as possible. Which approach fits best?',
      options: [
        { id: 'map', text: 'A hash map from price to position' },
        { id: 'two-ends', text: 'Two pointers from both ends, without sorting' },
        { id: 'window', text: 'A sliding window' },
        { id: 'stack', text: 'A stack' },
      ],
      answer: 'map',
      explanation:
        '“A pair” plus “no order” points to a map: look up budget − price for each one, O(n). Two pointers only work on sorted prices.',
      chapterId: 'spot-it',
    },
    {
      id: 'space',
      kind: 'complexity',
      prompt: 'How much extra space does pair sum with a hash map use, for n numbers?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation: 'With no pair, every number goes into the map: up to n entries.',
      chapterId: 'spot-it',
    },
    {
      id: 'unique-pass',
      kind: 'multiple-choice',
      prompt:
        'Finding the first unique letter, why walk the word a second time instead of the map?',
      options: [
        { id: 'order', text: 'The answer must be the first unique letter in the word’s order' },
        { id: 'faster', text: 'Walking the word is faster than walking the map' },
        { id: 'counts', text: 'The counts aren’t finished until the second pass' },
        { id: 'memory', text: 'It saves memory' },
      ],
      answer: 'order',
      explanation:
        'The map knows how often each letter appears. Only the word knows which one comes first.',
      chapterId: 'remember',
    },
    {
      id: 'pair-next',
      kind: 'multiple-choice',
      prompt: 'Target 9. The map holds 8 and 3. The next number is 6. What happens?',
      context: '8 3 6 1',
      options: [
        { id: 'found', text: '6 needs 3, which is in the map: pair found' },
        { id: 'store', text: '6 goes into the map' },
        { id: 'skip', text: '6 is skipped' },
        { id: 'restart', text: 'The search starts again from 8' },
      ],
      answer: 'found',
      explanation: '9 − 6 = 3, and 3 was stored earlier, so 3 and 6 are the pair.',
      chapterId: 'pair-sum',
    },
    {
      id: 'store-first',
      kind: 'true-false',
      prompt:
        'For pair sum, it doesn’t matter whether you store the number before or after looking up its partner.',
      answer: false,
      explanation:
        'Store first and a number can find itself: for a target of 8, a single 4 would “pair” with itself.',
      chapterId: 'pair-sum',
    },
    {
      id: 'pair-time',
      kind: 'complexity',
      prompt: 'How long does pair sum with a hash map take on n unsorted numbers?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
        { id: 'log', text: 'O(log n)' },
      ],
      answer: 'linear',
      explanation: 'One pass, with one lookup and at most one store per number, each about O(1).',
      chapterId: 'pair-sum',
    },
    {
      id: 'anagram-counts',
      kind: 'multiple-choice',
      prompt: 'After counting the letters of LEVEL, what is in the map?',
      options: [
        { id: 'right', text: 'L 2, E 2, V 1' },
        { id: 'once', text: 'L 1, E 1, V 1' },
        { id: 'five', text: 'L 1, E 1, V 1, E 1, L 1' },
        { id: 'wrong', text: 'L 2, E 1, V 2' },
      ],
      answer: 'right',
      explanation: 'One key per different letter, with how often it appears.',
      chapterId: 'counting',
    },
    {
      id: 'anagram-stop',
      kind: 'multiple-choice',
      prompt: 'Comparing RAT with CAR, when can the check stop?',
      options: [
        { id: 'c', text: 'At C: RAT has no C to take away' },
        { id: 'end', text: 'Only after every letter of CAR' },
        { id: 'length', text: 'Before counting: the lengths differ' },
        { id: 'never', text: 'It can’t tell: they are anagrams' },
      ],
      answer: 'c',
      explanation:
        'The lengths match, so counting starts. C’s count is 0, so CAR needs a letter RAT doesn’t have.',
      chapterId: 'counting',
    },
    {
      id: 'when-two-pointers',
      kind: 'multiple-choice',
      prompt: 'The numbers are already sorted and memory is tight. Which fits better for pair sum?',
      options: [
        { id: 'two', text: 'Two pointers: O(n) time, O(1) space' },
        { id: 'map', text: 'A hash map: O(n) time, O(n) space' },
        { id: 'nested', text: 'Nested loops: O(n²) time, O(1) space' },
        { id: 'sort', text: 'Sort again, then a hash map' },
      ],
      answer: 'two',
      explanation:
        'Sorted input is the two-pointer clue. A map works too, but spends O(n) memory it doesn’t need.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
