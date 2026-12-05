import type { Quiz } from '../../schema';

/** Heap Sort quiz (ALGORITHM-CATALOG A7). Each question links to its chapter. */
export const quiz = {
  topicId: 'heap-sort',
  questions: [
    {
      id: 'which-heap',
      kind: 'multiple-choice',
      prompt: 'To sort into ascending order, which heap does heap sort build first?',
      options: [
        { id: 'max', text: 'A max-heap' },
        { id: 'min', text: 'A min-heap' },
        { id: 'both', text: 'One of each' },
        { id: 'none', text: 'No heap: it sorts the tree directly' },
      ],
      answer: 'max',
      explanation:
        'A max-heap puts the largest item at the root, so it can be swapped to the end, where it belongs.',
      chapterId: 'build',
    },
    {
      id: 'build-cost',
      kind: 'complexity',
      prompt:
        'How long does building the heap from n items take, sifting down from the last parent?',
      options: [
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation:
        'Most nodes are near the bottom and sift only a level or two, so the total is O(n).',
      chapterId: 'build',
    },
    {
      id: 'after-swap',
      kind: 'multiple-choice',
      prompt: 'This max-heap starts its first round. Where does 10 end up?',
      context: 'max-heap: 10 5 8 4 1 3 7',
      options: [
        { id: 'end', text: 'Index 6, the last' },
        { id: 'root', text: 'It stays at index 0' },
        { id: 'one', text: 'Index 1' },
        { id: 'removed', text: 'It is removed from the array' },
      ],
      answer: 'end',
      explanation:
        'The root swaps with the last item of the heap, so 10 goes to index 6, its final place.',
      chapterId: 'swap-root',
    },
    {
      id: 'new-root',
      kind: 'multiple-choice',
      prompt: 'After that swap, which item is at the root, about to sift down?',
      context: 'max-heap: 10 5 8 4 1 3 7',
      options: [
        { id: 'seven', text: '7' },
        { id: 'eight', text: '8' },
        { id: 'five', text: '5' },
        { id: 'three', text: '3' },
      ],
      answer: 'seven',
      explanation: '7 was the heap’s last item, so the swap moves it to the root.',
      chapterId: 'swap-root',
    },
    {
      id: 'sift-limit',
      kind: 'true-false',
      prompt: 'When sifting down, heap sort compares the root with items in the sorted part too.',
      answer: false,
      explanation:
        'Sifting stops at the end of the heap. The sorted part is in its final order and is never looked at again.',
      chapterId: 'sift-down',
    },
    {
      id: 'sift-child',
      kind: 'multiple-choice',
      prompt: 'Sifting down in a max-heap, which child does the item swap with?',
      options: [
        { id: 'larger', text: 'The larger child' },
        { id: 'smaller', text: 'The smaller child' },
        { id: 'left', text: 'Always the left child' },
        { id: 'last', text: 'The last item in the heap' },
      ],
      answer: 'larger',
      explanation:
        'The larger child becomes the parent of the other, so the max-heap rule still holds.',
      chapterId: 'sift-down',
    },
    {
      id: 'rounds',
      kind: 'multiple-choice',
      prompt: 'How many rounds of swap and sift does heap sort take on 8 items?',
      options: [
        { id: 'seven', text: '7' },
        { id: 'eight', text: '8' },
        { id: 'three', text: '3' },
        { id: 'sixteen', text: '16' },
      ],
      answer: 'seven',
      explanation:
        'Each round places one item. When one item is left in the heap, it is already in place.',
      chapterId: 'repeat',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'What is heap sort’s worst-case time?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
        { id: 'log', text: 'O(log n)' },
      ],
      answer: 'nlogn',
      explanation: 'n − 1 rounds, each with a sift down of at most log₂ n levels.',
      chapterId: 'repeat',
    },
    {
      id: 'space',
      kind: 'complexity',
      prompt: 'How much extra space does heap sort need?',
      options: [
        { id: 'const', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'nlogn', text: 'O(n log n)' },
      ],
      answer: 'const',
      explanation: 'The heap and the sorted part share the one array, so it sorts in place.',
      chapterId: 'compare',
    },
    {
      id: 'stable',
      kind: 'true-false',
      prompt: 'Heap sort is stable: equal items keep their order.',
      answer: false,
      explanation: 'Swapping the root to the end can jump an item past others with the same value.',
      chapterId: 'compare',
    },
  ],
} satisfies Quiz;
