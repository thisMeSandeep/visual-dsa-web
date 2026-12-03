import type { Reference } from '../../schema';

/** Deque cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'deque',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **deque** (double-ended queue, said “deck”) lets items join and leave at both the **front** and the **back**.',
        },
        { kind: 'heading', text: 'In a circular buffer' },
        {
          kind: 'table',
          columns: ['Operation', 'What changes'],
          rows: [
            ['Push front', 'front = (front − 1 + capacity) mod capacity'],
            ['Push back', 'slot (front + size) mod capacity'],
            ['Pop front', 'front = (front + 1) mod capacity'],
            ['Pop back', 'size − 1 (back is (front + size − 1) mod capacity)'],
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Sliding-window maximum and minimum.',
            'Undo histories that also drop their oldest entries.',
            'Work-stealing task queues, palindrome checks.',
          ],
        },
      ],
    },
    {
      id: 'complexity',
      title: 'Complexity',
      blocks: [
        {
          kind: 'table',
          columns: ['Operation', 'Time'],
          rows: [
            ['Push front / back', 'O(1)'],
            ['Pop front / back', 'O(1)'],
            ['Peek front / back', 'O(1)'],
            ['Access by position', 'O(1) in a buffer, O(n) in a linked list'],
          ],
        },
        {
          kind: 'text',
          text: 'Space: **O(n)**. A doubly linked list also makes a deque, with no fixed capacity.',
        },
      ],
    },
    {
      id: 'pitfalls',
      title: 'Pitfalls',
      blocks: [
        {
          kind: 'bullets',
          items: [
            'Stepping the front back from slot 0: add the capacity before taking mod, or it goes negative.',
            'Track the size (or a spare slot): front and back alone can’t tell full from empty.',
            'A fixed buffer can fill up; grow it or reject the push.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
