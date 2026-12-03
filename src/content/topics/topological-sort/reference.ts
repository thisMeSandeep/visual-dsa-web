import type { Reference } from '../../schema';

/** Topological Sort cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'topological-sort',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **topological order** of a directed graph lists every vertex so that each edge goes from earlier to later. It exists only if the graph has no cycle (a **DAG**).',
        },
        { kind: 'heading', text: 'Kahn’s algorithm' },
        {
          kind: 'bullets',
          items: [
            'Count each vertex’s **in-degree** (edges coming in).',
            'Queue every vertex with in-degree 0.',
            'Take one, add it to the order, and remove its edges: lower each target’s in-degree.',
            'Queue any vertex whose in-degree reaches 0. Repeat until the queue is empty.',
            'Fewer than V vertices in the order means a **cycle**.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Course plans, build systems, spreadsheet recalculation, task scheduling.',
            'Checking a set of dependencies has no cycle.',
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
          columns: ['Step', 'Time'],
          rows: [
            ['Count in-degrees', 'O(V + E)'],
            ['Queue and take each vertex', 'O(V)'],
            ['Remove each edge', 'O(E)'],
            ['Total', 'O(V + E)'],
          ],
        },
        { kind: 'text', text: 'Space: **O(V)** for the in-degrees, the queue and the order.' },
      ],
    },
    {
      id: 'pitfalls',
      title: 'Pitfalls',
      blocks: [
        {
          kind: 'bullets',
          items: [
            'It only makes sense for **directed** graphs: two-way edges have no before and after.',
            'Check the order’s length: a cycle doesn’t throw, it just leaves vertices out.',
            'Many orders are often valid. Use a priority queue instead of a queue to get, say, the A–Z first one.',
            'A DFS works too: list each vertex as its call finishes, then reverse the list.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
