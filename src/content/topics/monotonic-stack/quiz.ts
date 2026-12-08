import type { Quiz } from '../../schema';

/** Monotonic Stack quiz (docs/patterns.md PT-5). Each question links to its chapter. */
export const quiz = {
  topicId: 'monotonic-stack',
  questions: [
    {
      id: 'which-stock',
      kind: 'multiple-choice',
      prompt:
        'For each day’s share price, find how many days pass until a higher price. Which approach fits best?',
      options: [
        { id: 'mono', text: 'A monotonic stack' },
        { id: 'window', text: 'A sliding window' },
        { id: 'prefix', text: 'Prefix sums' },
        { id: 'sort', text: 'Sort the prices first' },
      ],
      answer: 'mono',
      explanation:
        '“For each item, the next bigger one” is the clue. Days wait on the stack until a higher price pops them: O(n).',
      chapterId: 'spot-it',
    },
    {
      id: 'which-not',
      kind: 'multiple-choice',
      prompt:
        'Find the biggest total of any 3 days in a row of sales figures. Which approach fits best?',
      options: [
        { id: 'window', text: 'A sliding window' },
        { id: 'mono', text: 'A monotonic stack' },
        { id: 'map', text: 'A hash map' },
        { id: 'two', text: 'Two pointers from both ends' },
      ],
      answer: 'window',
      explanation:
        'A fixed run of 3 neighbours is a window’s job. A monotonic stack answers “next bigger or smaller” for each item.',
      chapterId: 'spot-it',
    },
    {
      id: 'order',
      kind: 'multiple-choice',
      prompt: 'Finding the next greater element, what order are the numbers on the stack in?',
      options: [
        { id: 'falling', text: 'Smaller toward the top' },
        { id: 'rising', text: 'Bigger toward the top' },
        { id: 'input', text: 'Whatever order they arrived in' },
        { id: 'sorted', text: 'Fully sorted, like the input sorted' },
      ],
      answer: 'falling',
      explanation:
        'A bigger arrival pops every smaller one on top, so what stays always gets smaller toward the top.',
      chapterId: 'in-order',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'There is a while loop inside the for loop. How long does the whole scan take?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
        { id: 'log', text: 'O(log n)' },
      ],
      answer: 'linear',
      explanation:
        'Each index is pushed once and popped at most once, so all the inner loops together do at most n pops.',
      chapterId: 'in-order',
    },
    {
      id: 'predict-pop',
      kind: 'multiple-choice',
      prompt:
        'Next greater element. The stack holds 9, 6, 4 (top). The next number is 7. What happens?',
      options: [
        { id: 'two', text: '4 and 6 pop, both answered by 7; then 7 is pushed' },
        { id: 'one', text: 'Only 4 pops; then 7 is pushed' },
        { id: 'all', text: 'All three pop' },
        { id: 'none', text: 'Nothing pops; 7 is pushed' },
      ],
      answer: 'two',
      explanation: '7 is bigger than 4 and 6, but not 9. So 9 stays, waiting, under the new 7.',
      chapterId: 'next-greater',
    },
    {
      id: 'leftover',
      kind: 'true-false',
      prompt:
        'When the scan ends, the numbers still on the stack have no bigger number after them.',
      answer: true,
      explanation: 'Anything bigger would have popped them. So their answer is – (or 0 days).',
      chapterId: 'next-greater',
    },
    {
      id: 'indices',
      kind: 'multiple-choice',
      prompt: 'For days until warmer, why does the stack hold indices rather than temperatures?',
      options: [
        { id: 'distance', text: 'The answer is a distance: today’s index minus the waiting day’s' },
        { id: 'smaller', text: 'Indices take less memory' },
        { id: 'sort', text: 'Indices keep the stack sorted' },
        { id: 'duplicates', text: 'Temperatures can’t repeat on a stack' },
      ],
      answer: 'distance',
      explanation:
        'You still compare temperatures (by looking them up), but only the index tells you how many days passed.',
      chapterId: 'warmer',
    },
    {
      id: 'warmer-predict',
      kind: 'multiple-choice',
      prompt: 'Temperatures 73 74 75 71 69 72 76. How many days does day 2 (75°) wait?',
      options: [
        { id: 'four', text: '4' },
        { id: 'one', text: '1' },
        { id: 'zero', text: '0' },
        { id: 'three', text: '3' },
      ],
      answer: 'four',
      explanation: 'The first warmer day is 76° on day 6, and 6 − 2 = 4.',
      chapterId: 'warmer',
    },
    {
      id: 'rect-when',
      kind: 'multiple-choice',
      prompt: 'Largest rectangle: when is a bar’s rectangle measured?',
      options: [
        { id: 'pop', text: 'When a lower bar pops it off the stack' },
        { id: 'push', text: 'When it is pushed' },
        { id: 'taller', text: 'When a taller bar arrives' },
        { id: 'end', text: 'Only at the very end' },
      ],
      answer: 'pop',
      explanation:
        'A lower bar is the first that its rectangle can’t cover, so the right edge is known then. The bar under it on the stack gives the left edge.',
      chapterId: 'rectangle',
    },
    {
      id: 'sentinel',
      kind: 'true-false',
      prompt:
        'In the histogram scan, the extra height of 0 past the end can be left out without changing the answer.',
      answer: false,
      explanation:
        'Bars still on the stack at the end would never be measured. For 1 2 3, the answer 4 comes only from those last pops.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
