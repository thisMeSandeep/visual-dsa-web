import type { Quiz } from '../../schema';

/** Top K Elements quiz (docs/patterns.md PT-9). Each question links to its chapter. */
export const quiz = {
  topicId: 'top-k-elements',
  questions: [
    {
      id: 'which-closest',
      kind: 'multiple-choice',
      prompt:
        'Given a million points, find the 10 closest to the origin, using little memory. Which approach fits best?',
      options: [
        { id: 'heap', text: 'A max-heap of 10, ordered by distance' },
        { id: 'sort', text: 'Sort every point by distance, then take 10' },
        { id: 'stack', text: 'A monotonic stack of distances' },
        { id: 'two', text: 'Two pointers from both ends' },
      ],
      answer: 'heap',
      explanation:
        '“The 10 closest” is a best-k clue. Closest means smallest, so a max-heap of 10 keeps the farthest of them on top, ready to be beaten: O(n log 10) time, O(10) space.',
      chapterId: 'spot-it',
    },
    {
      id: 'which-words',
      kind: 'multiple-choice',
      prompt:
        'Find the 3 words that appear most often in a long document. Which approach fits best?',
      options: [
        { id: 'count-heap', text: 'Count words in a hash map, then a min-heap of 3 by count' },
        { id: 'sort-words', text: 'Sort the words, then take the first 3' },
        { id: 'heap-words', text: 'A min-heap of 3 words, with no counting' },
        { id: 'binary', text: 'Binary search on the counts' },
      ],
      answer: 'count-heap',
      explanation:
        '“Most often” needs counts first. Then the best 3 counts are a top-k problem: a min-heap of 3, ordered by count.',
      chapterId: 'spot-it',
    },
    {
      id: 'heap-kind',
      kind: 'multiple-choice',
      prompt: 'To keep the k largest numbers seen so far, which heap do you use, and why?',
      options: [
        { id: 'min', text: 'A min-heap: its root is the smallest kept, the one to beat' },
        { id: 'max', text: 'A max-heap: its root is the largest, the best answer' },
        { id: 'either', text: 'Either works the same' },
        { id: 'none', text: 'No heap: a sorted array is faster' },
      ],
      answer: 'min',
      explanation:
        'A new number gets in only if it beats the weakest of the k kept. A min-heap puts that one at the root, ready to compare and remove.',
      chapterId: 'heap-of-k',
    },
    {
      id: 'skip',
      kind: 'multiple-choice',
      prompt:
        'Keeping the 3 largest, the min-heap holds 9, 6 and 8, with 6 at the root. Next is 4. What happens?',
      options: [
        { id: 'skip', text: '4 is skipped: it can’t beat 6' },
        { id: 'replace', text: '4 replaces 6 at the root' },
        { id: 'push', text: '4 is pushed, and the heap grows to 4' },
        { id: 'nine', text: '4 replaces 9' },
      ],
      answer: 'skip',
      explanation:
        '6 is the smallest of the best 3. Anything no bigger than 6 can’t be in the top 3, so it costs one comparison and no heap work.',
      chapterId: 'heap-of-k',
    },
    {
      id: 'kth',
      kind: 'multiple-choice',
      prompt:
        'After every number has gone through a min-heap of size k, where is the k-th largest?',
      options: [
        { id: 'root', text: 'At the root' },
        { id: 'last', text: 'At the last index of the heap’s array' },
        { id: 'leaf', text: 'At one of the leaves' },
        { id: 'gone', text: 'It was removed along the way' },
      ],
      answer: 'root',
      explanation:
        'The heap holds the k largest, and the root is the smallest of them: exactly the k-th largest, read in O(1).',
      chapterId: 'largest',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'How long does finding the k largest of n numbers take with a min-heap of size k?',
      options: [
        { id: 'nlogk', text: 'O(n log k)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'klogn', text: 'O(k log n)' },
        { id: 'nk', text: 'O(n × k)' },
      ],
      answer: 'nlogk',
      explanation:
        'Each of the n numbers costs at most one push or one replace, on a heap of at most k: O(log k) each.',
      chapterId: 'largest',
    },
    {
      id: 'order-by',
      kind: 'multiple-choice',
      prompt:
        'Finding the k most frequent numbers, the heap holds (number, count) pairs. What must it be ordered by?',
      options: [
        { id: 'count', text: 'The count' },
        { id: 'number', text: 'The number' },
        { id: 'first', text: 'Where each number first appears' },
        { id: 'none', text: 'Nothing: the heap just stores them' },
      ],
      answer: 'count',
      explanation:
        '“Most frequent” compares counts. Ordering by the number would keep the k largest numbers instead.',
      chapterId: 'frequent',
    },
    {
      id: 'predict-frequent',
      kind: 'multiple-choice',
      prompt: 'Numbers 2 7 2 5 7 2, k = 2. Which two are the most frequent?',
      options: [
        { id: 'right', text: '2 and 7' },
        { id: 'big', text: '7 and 5' },
        { id: 'first', text: '2 and 5' },
        { id: 'one', text: 'Just 2' },
      ],
      answer: 'right',
      explanation:
        '2 appears 3 times, 7 twice and 5 once. The two highest counts belong to 2 and 7.',
      chapterId: 'frequent',
    },
    {
      id: 'merge-size',
      kind: 'multiple-choice',
      prompt: 'Merging k sorted lists with a min-heap, how many items does the heap hold at most?',
      options: [
        { id: 'k', text: 'k: one per list' },
        { id: 'n', text: 'All n items' },
        { id: 'one', text: 'One' },
        { id: 'twok', text: '2k: two per list' },
      ],
      answer: 'k',
      explanation:
        'Each list only needs its front item in the heap. When an item leaves, the next one from its own list takes its place.',
      chapterId: 'merge',
    },
    {
      id: 'merge-time',
      kind: 'complexity',
      prompt: 'How long does merging k sorted lists of n items in all take with a heap?',
      options: [
        { id: 'nlogk', text: 'O(n log k)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'nk', text: 'O(n × k)' },
        { id: 'n', text: 'O(n)' },
      ],
      answer: 'nlogk',
      explanation:
        'Every item goes into and out of a heap of at most k once. Picking the smallest front by scanning all k would be O(n × k).',
      chapterId: 'merge',
    },
    {
      id: 'sorted-order',
      kind: 'true-false',
      prompt: 'Read from index 0 to the end, the heap’s array lists the k largest in sorted order.',
      answer: false,
      explanation:
        'A heap only promises each parent is no bigger than its children. To list them in order, pop them one at a time: O(k log k).',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
