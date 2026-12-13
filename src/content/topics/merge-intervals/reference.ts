import type { Reference } from '../../schema';

/** Merge Intervals cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'merge-intervals',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Whenever the input is a list of **starts and ends** and the question is about overlaps, sort first. Then one pass is enough.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What to do'],
          rows: [
            ['**Merge** or join overlapping ranges', 'Sort by start, grow the last one'],
            ['**Add** a range to a sorted list', 'Copy, take in overlaps, copy the rest'],
            ['How many **rooms**, or how many **at once**', 'Sweep the starts and ends, and count'],
            ['The **most** that don’t overlap', 'Sort by end, keep what fits'],
            ['The **fewest to remove** so none overlap', 'Total − the most you can keep'],
            ['Can one person **attend them all**?', 'Sort by start, check each neighbour'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Comparing every interval with every other: **O(n²)** time. Sorting puts the ones that overlap side by side, so it’s **O(n log n)**, or **O(n)** if the list is already sorted.',
        },
        {
          kind: 'text',
          text: 'Two intervals overlap when each one starts before the other ends: **a.start < b.end** and **b.start < a.end**. Use ≤ if touching counts.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        { kind: 'heading', text: 'Merge' },
        {
          kind: 'bullets',
          items: [
            '**Sort** by start.',
            '**Compare** each interval’s start with the last merged end.',
            '**Overlap?** Set that end to the later of the two.',
            '**Gap?** Start a new one.',
          ],
        },
        { kind: 'heading', text: 'Variants' },
        {
          kind: 'bullets',
          items: [
            '**Insert:** the list is sorted already, so skip the sort. Grow the new one at both ends.',
            '**Rooms:** sort the starts and the ends separately. Add one at a start, take one away at an end, and keep the highest count.',
            '**Keep the most:** sort by end. Keep one if it starts at or after the last kept end.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Forgetting to **sort**.',
            'Taking the new end instead of the **later** end, which goes wrong when one is inside another.',
            'Sorting by **start** to keep the most. A long early one blocks the rest.',
            'Counting a **start before an end** at the same time, which opens a room you don’t need.',
            'Not asking whether intervals that only **touch** overlap.',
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
            ['Merge overlapping intervals', 'Keep the later end', 'O(n log n)', 'O(n)'],
            ['Insert an interval', 'Already sorted, so one pass', 'O(n)', 'O(n)'],
            ['Can you attend every meeting?', 'Any overlap means no', 'O(n log n)', 'O(1)'],
            ['Fewest meeting rooms', 'The most going on at once', 'O(n log n)', 'O(n)'],
            ['Most non-overlapping intervals', 'Sort by end, keep what fits', 'O(n log n)', 'O(1)'],
            ['Fewest to remove', 'Total − the most you can keep', 'O(n log n)', 'O(1)'],
            [
              'Fewest arrows to burst balloons',
              'One arrow at the earliest end',
              'O(n log n)',
              'O(1)',
            ],
            ['Where two schedules overlap', 'One pointer in each list', 'O(n + m)', 'O(n + m)'],
          ],
        },
      ],
    },
  ],
} satisfies Reference;
