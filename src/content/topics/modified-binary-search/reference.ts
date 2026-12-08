import type { Reference } from '../../schema';

/** Modified Binary Search cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'modified-binary-search',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Binary search works whenever one check can rule out half of what’s left, sorted or not.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What one check tells you'],
          rows: [
            ['Sorted, then **rotated**', 'Which half is sorted, and is the target in it?'],
            ['Find a **peak**', 'Uphill or downhill from mid?'],
            ['**Smallest** X that still works', 'Does mid work? If so, so does anything bigger'],
            ['**Largest** X that still works', 'Does mid work? If so, so does anything smaller'],
            ['**Minimum** of a rotated array', 'Is mid past the drop?'],
            ['**First** or **last** of equal values', 'See Binary Search: keep a match, look on'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Checking every item or every answer: **O(n)**, or **O(n × range)** on the answer. Halving: **O(log n)**, or **O(n log range)**.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        { kind: 'heading', text: 'Rotated search' },
        {
          kind: 'bullets',
          items: [
            'If a[low] ≤ a[mid], the **left** half is sorted; otherwise the **right** half is.',
            'Target between that half’s ends? Keep it. If not, keep the other half.',
          ],
        },
        { kind: 'heading', text: 'Search on the answer' },
        {
          kind: 'bullets',
          items: [
            '**Range:** the smallest and largest answers that could be right.',
            '**Check:** does mid work? It must flip from no to yes only once.',
            '**Loop:** while low < high, mid = (low + high) ÷ 2.',
            '**Works:** high = mid. **Doesn’t:** low = mid + 1. Return low.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'high = mid needs **low < high**, not low <= high, or the loop never ends.',
            'A range that misses the answer: the check must be true at its top.',
            'Rotated search with **repeated** values can’t always tell which half is sorted.',
            'In a peak search, compare with **mid + 1**, which exists while low < high.',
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
            [
              'Search in rotated sorted array',
              'Keep the sorted half if the target fits',
              'O(log n)',
              'O(1)',
            ],
            ['Find minimum in rotated array', 'Compare mid with high', 'O(log n)', 'O(1)'],
            ['Find peak element', 'Walk uphill from mid', 'O(log n)', 'O(1)'],
            ['Ship packages within D days', 'Smallest capacity that works', 'O(n log S)', 'O(1)'],
            ['Koko eating bananas', 'Smallest speed that works', 'O(n log max)', 'O(1)'],
            ['Split array largest sum', 'Smallest biggest part that works', 'O(n log S)', 'O(1)'],
          ],
        },
      ],
    },
  ],
} satisfies Reference;
