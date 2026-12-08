import type { Reference } from '../../schema';

/** Monotonic Stack cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'monotonic-stack',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Items wait on a stack kept in order until the item that answers them arrives.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'Stack order (bottom → top)'],
          rows: [
            ['**Next greater** item, next higher price', 'Getting smaller'],
            ['**Next smaller** item', 'Getting bigger'],
            ['**How many days until** warmer', 'Getting smaller, holding indices'],
            ['**Largest rectangle** under bars', 'Getting bigger, holding indices'],
            ['**Remove digits** to make the smallest number', 'Getting bigger'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Looking ahead from every item: **O(n²)**. With the stack: **O(n)** time, because each index is pushed and popped once, and **O(n)** space.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        {
          kind: 'bullets',
          items: [
            '**For** each item, in order:',
            '**Pop** while the top is answered by this item, recording each answer.',
            '**Push** this item (usually its index).',
            '**After** the loop, what’s left on the stack has no answer.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Store **indices** when the answer is a distance or a width.',
            'Decide whether an **equal** value pops (≥) or stays (>).',
            'Don’t forget the items **left on the stack** at the end.',
            'For the histogram, add a height of **0** past the end to measure every bar.',
            'Popping happens in a **while**, not an if: one item can answer many.',
          ],
        },
      ],
    },
    {
      id: 'problems',
      title: 'Problems',
      blocks: [
        {
          kind: 'table',
          columns: ['Problem', 'Twist', 'Time', 'Space'],
          rows: [
            ['Next greater element', 'Pop smaller tops; answer with the new item', 'O(n)', 'O(n)'],
            ['Days until warmer', 'Answer with the index difference', 'O(n)', 'O(n)'],
            ['Largest rectangle in a histogram', 'Rising stack; measure on pop', 'O(n)', 'O(n)'],
            ['Next greater in a circular list', 'Walk the list twice', 'O(n)', 'O(n)'],
            ['Stock span', 'Count how many smaller days you pop', 'O(n)', 'O(n)'],
            ['Trapping rain water', 'Water fills between a bar and a taller one', 'O(n)', 'O(n)'],
          ],
        },
      ],
    },
  ],
} satisfies Reference;
