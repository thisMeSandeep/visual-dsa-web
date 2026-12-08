import type { Quiz } from '../../schema';

/** Modified Binary Search quiz (docs/patterns.md PT-8). Each question links to its chapter. */
export const quiz = {
  topicId: 'modified-binary-search',
  questions: [
    {
      id: 'which-rotated',
      kind: 'multiple-choice',
      prompt:
        'A sorted array of different numbers was rotated an unknown number of places. Find a value in O(log n). Which approach fits best?',
      options: [
        { id: 'modified', text: 'Binary search, keeping the sorted half when the target is in it' },
        { id: 'sort', text: 'Sort it again, then binary search' },
        { id: 'linear', text: 'Check every item' },
        { id: 'set', text: 'Put the items in a hash set' },
      ],
      answer: 'modified',
      explanation:
        'Sorting is O(n log n) and checking every item O(n). One half of any range is always sorted, so binary search still works: O(log n).',
      chapterId: 'spot-it',
    },
    {
      id: 'which-answer',
      kind: 'multiple-choice',
      prompt:
        'Find the smallest eating speed that finishes all the piles within h hours. A faster speed always finishes too. Which approach fits best?',
      options: [
        {
          id: 'answer',
          text: 'Binary search on the speed, checking each with a pass over the piles',
        },
        { id: 'every', text: 'Try every speed from 1 upwards' },
        { id: 'heap', text: 'A heap of the piles' },
        { id: 'window', text: 'A sliding window over the piles' },
      ],
      answer: 'answer',
      explanation:
        '“Does this speed work?” is no, then yes from some speed on. Binary search finds where it flips: O(n log max pile).',
      chapterId: 'spot-it',
    },
    {
      id: 'half',
      kind: 'multiple-choice',
      prompt: 'In 6 7 9 1 3 4 5, low is on 6, mid on 1 and high on 5. Which half is sorted?',
      options: [
        { id: 'right', text: 'The right half: 1 3 4 5' },
        { id: 'left', text: 'The left half: 6 7 9 1' },
        { id: 'both', text: 'Both halves' },
        { id: 'neither', text: 'Neither' },
      ],
      answer: 'right',
      explanation: '6 > 1, so the drop lies between low and mid. That leaves mid to high in order.',
      chapterId: 'which-half',
    },
    {
      id: 'keep',
      kind: 'multiple-choice',
      prompt:
        'In 4 5 6 7 0 1 2, mid is on 7 and the left half 4 5 6 7 is sorted. You want 1. What happens next?',
      options: [
        { id: 'right', text: '1 isn’t between 4 and 7, so keep the right half' },
        { id: 'left', text: '1 is smaller than 7, so keep the left half' },
        { id: 'stop', text: 'Stop: 1 isn’t in the array' },
        { id: 'both', text: 'Search both halves' },
      ],
      answer: 'right',
      explanation:
        'Plain binary search would go left because 1 < 7, and miss it. In a rotated array, only the sorted half can be ruled in or out by its ends.',
      chapterId: 'rotated',
    },
    {
      id: 'repeats',
      kind: 'true-false',
      prompt: 'Rotated search works just as well when the array has repeated values.',
      answer: false,
      explanation:
        'With repeats, a[low] can equal a[mid] while the drop is in either half. The worst case then becomes O(n).',
      chapterId: 'rotated',
    },
    {
      id: 'peak-step',
      kind: 'multiple-choice',
      prompt: 'Finding a peak, mid holds 4 and the item after it holds 7. Where do you look next?',
      options: [
        { id: 'right', text: 'Right of mid: low = mid + 1' },
        { id: 'left', text: 'Left of mid, including mid: high = mid' },
        { id: 'stop', text: 'Stop: 4 is a peak' },
        { id: 'both', text: 'Both sides' },
      ],
      answer: 'right',
      explanation:
        'Uphill to the right. Climbing must top out somewhere on that side, even if it’s the last item.',
      chapterId: 'peak',
    },
    {
      id: 'peak-time',
      kind: 'complexity',
      prompt: 'How long does finding a peak this way take, in an array of n items?',
      options: [
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'constant', text: 'O(1)' },
      ],
      answer: 'log',
      explanation: 'Each comparison of mid with its neighbour throws away half the range.',
      chapterId: 'peak',
    },
    {
      id: 'range',
      kind: 'multiple-choice',
      prompt:
        'Weights 2 3 1 2 4 must ship within some number of days. Which candidate capacities does the search cover?',
      options: [
        { id: 'right', text: '4 (the heaviest) to 12 (the total)' },
        { id: 'one', text: '1 to 12' },
        { id: 'weights', text: 'Just 1, 2, 3 and 4, the weights themselves' },
        { id: 'days', text: '1 to the number of days' },
      ],
      answer: 'right',
      explanation:
        'Below 4 the heaviest weight can’t go at all. At 12 everything goes in one day, so the answer is never more.',
      chapterId: 'answer',
    },
    {
      id: 'works-move',
      kind: 'multiple-choice',
      prompt:
        'Looking for the smallest capacity that works, mid’s capacity works. Which line comes next?',
      options: [
        { id: 'keep', text: 'high = mid' },
        { id: 'skip', text: 'high = mid − 1' },
        { id: 'right', text: 'low = mid + 1' },
        { id: 'return', text: 'return mid' },
      ],
      answer: 'keep',
      explanation:
        'mid works, so it might be the answer: keep it in range. Something smaller might also work, so keep looking left.',
      chapterId: 'template',
    },
    {
      id: 'answer-time',
      kind: 'complexity',
      prompt:
        'n weights, candidate capacities from the heaviest to the total S. How long does the search take?',
      options: [
        { id: 'right', text: 'O(n log S)' },
        { id: 'log', text: 'O(log S)' },
        { id: 'ns', text: 'O(n × S)' },
        { id: 'n', text: 'O(n)' },
      ],
      answer: 'right',
      explanation: 'About log S checks, and each check loads all n weights.',
      chapterId: 'answer',
    },
  ],
} satisfies Quiz;
