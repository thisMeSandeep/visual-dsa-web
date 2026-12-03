import type { Reference } from '../../schema';

/** Dijkstra cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'dijkstra',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: '**Dijkstra’s algorithm** finds the cheapest path from one start to every vertex of a weighted graph with no negative weights.',
        },
        { kind: 'heading', text: 'How it works' },
        {
          kind: 'bullets',
          items: [
            'Set the start’s distance to 0 and every other to ∞. Push the start into a **priority queue**.',
            'Pop the closest vertex. If it’s already settled, skip it; otherwise it’s **settled**.',
            '**Relax** each edge out of it: if going through it is cheaper, lower the neighbour’s distance, record **via**, and push it.',
            'Repeat until the queue is empty (or the target is settled).',
            'Rebuild a path by following via back from the end.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Routes on road maps, network routing, game path finding.',
            'Any “cheapest way from here” question with costs that can’t be negative.',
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
          columns: ['Priority queue', 'Time'],
          rows: [
            ['Binary heap', 'O((V + E) log V)'],
            ['Plain array (scan for the minimum)', 'O(V²)'],
          ],
        },
        {
          kind: 'text',
          text: 'Space: **O(V + E)**: the table, plus up to one heap entry per relaxation. The array version suits dense graphs.',
        },
      ],
    },
    {
      id: 'versus',
      title: 'Compared',
      blocks: [
        {
          kind: 'table',
          columns: ['Algorithm', 'Weights', 'Time'],
          rows: [
            ['BFS', 'None (counts edges)', 'O(V + E)'],
            ['Dijkstra', 'Not negative', 'O((V + E) log V)'],
            ['Bellman-Ford', 'Any, finds negative cycles', 'O(V × E)'],
          ],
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
            'Negative weights give wrong answers, without any error.',
            'Skip **stale** queue entries: a vertex can be pushed again each time it improves.',
            'Settle on pop, not on push: a vertex’s distance is only final when it comes out.',
            'Unreachable vertices keep ∞. Check before following via.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
