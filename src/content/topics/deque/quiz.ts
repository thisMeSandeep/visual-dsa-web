import type { Quiz } from '../../schema';

/** Deque quiz (ALGORITHM-CATALOG L7). Each links to its chapter. */
export const quiz = {
  topicId: 'deque',
  questions: [
    {
      id: 'ends',
      kind: 'multiple-choice',
      prompt: 'Where can items be added to and removed from a deque?',
      options: [
        { id: 'both', text: 'At both the front and the back' },
        { id: 'back-front', text: 'Added at the back, removed from the front' },
        { id: 'top', text: 'Only at the top' },
        { id: 'anywhere', text: 'At any position' },
      ],
      answer: 'both',
      explanation: 'Double-ended: push and pop work at either end.',
      chapterId: 'both-ends',
    },
    {
      id: 'stack',
      kind: 'true-false',
      prompt: 'A deque used only through pushBack and popBack behaves like a stack.',
      answer: true,
      explanation: 'One end only: the last item in is the first out. That’s a stack.',
      chapterId: 'both-ends',
    },
    {
      id: 'sequence',
      kind: 'multiple-choice',
      prompt:
        'Start empty. pushBack 5, pushFront 3, pushBack 8, popFront. What’s left, front to back?',
      options: [
        { id: 'five-eight', text: '5 8' },
        { id: 'three-five', text: '3 5' },
        { id: 'eight-five', text: '8 5' },
        { id: 'three-five-eight', text: '3 5 8' },
      ],
      answer: 'five-eight',
      explanation: 'The deque goes 5, then 3 5, then 3 5 8; popFront takes the 3.',
      chapterId: 'push-pop',
    },
    {
      id: 'cost',
      kind: 'complexity',
      prompt: 'How long does pushFront take on a circular-buffer deque?',
      options: [
        { id: 'constant', text: 'O(1)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'constant',
      explanation:
        'The front index steps back one slot. Nothing shifts, unlike inserting at an array’s start.',
      chapterId: 'push-pop',
    },
    {
      id: 'wrap',
      kind: 'multiple-choice',
      prompt: 'Capacity 6, the front is at slot 0. Where does pushFront put the new item?',
      options: [
        { id: 'five', text: 'Slot 5' },
        { id: 'minus-one', text: 'Slot −1' },
        { id: 'one', text: 'Slot 1' },
        { id: 'full', text: 'Nowhere: it overflows' },
      ],
      answer: 'five',
      explanation: '(0 − 1 + 6) mod 6 = 5: the front wraps round to the last slot.',
      chapterId: 'circular-buffer',
    },
    {
      id: 'back-slot',
      kind: 'multiple-choice',
      prompt: 'Capacity 6, front at slot 4, 4 items. Which slot holds the back item?',
      context: 'capacity = 6, front = 4, size = 4',
      options: [
        { id: 'one', text: 'Slot 1' },
        { id: 'seven', text: 'Slot 7' },
        { id: 'three', text: 'Slot 3' },
        { id: 'five', text: 'Slot 5' },
      ],
      answer: 'one',
      explanation: '(4 + 4 − 1) mod 6 = 1: the items fill slots 4, 5, 0 and 1.',
      chapterId: 'circular-buffer',
    },
    {
      id: 'shift',
      kind: 'true-false',
      prompt: 'Pushing at the front of a circular-buffer deque shifts every item one slot right.',
      answer: false,
      explanation: 'Only the front index moves. That’s why it’s O(1), not O(n).',
      chapterId: 'circular-buffer',
    },
    {
      id: 'window',
      kind: 'multiple-choice',
      prompt:
        'For the sliding-window maximum, what happens to smaller items at the back when a bigger one arrives?',
      options: [
        { id: 'pop', text: 'They’re popped: they can never be the maximum again' },
        { id: 'keep', text: 'They stay, in case the big one leaves' },
        { id: 'front', text: 'They move to the front' },
        { id: 'sort', text: 'The deque is sorted again' },
      ],
      answer: 'pop',
      explanation:
        'The bigger item is newer, so it stays in the window at least as long. The smaller ones can go.',
      chapterId: 'window-max',
    },
    {
      id: 'window-cost',
      kind: 'complexity',
      prompt: 'With a deque, how long does the sliding-window maximum take over n items?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'nk', text: 'O(n·k)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation: 'Each item is pushed once and popped at most once, so the work adds up to O(n).',
      chapterId: 'window-max',
    },
  ],
} satisfies Quiz;
