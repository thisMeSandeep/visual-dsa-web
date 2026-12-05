import type { Reference } from '../../schema';

/** Minimum Spanning Tree cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'minimum-spanning-tree',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **spanning tree** joins every vertex of a connected, undirected graph with V − 1 edges and no cycles. A **minimum** spanning tree has the smallest total weight.',
        },
        { kind: 'heading', text: 'Prim’s algorithm' },
        {
          kind: 'bullets',
          items: [
            'Grow **one tree** from any start vertex.',
            'Put the tree’s edges to new vertices **on offer** in a priority queue.',
            'Take the cheapest; skip it if both ends are already in the tree.',
          ],
        },
        { kind: 'heading', text: 'Kruskal’s algorithm' },
        {
          kind: 'bullets',
          items: [
            'Sort **every edge** by weight.',
            'Take each one, cheapest first, unless its ends are in the same **group**.',
            'A **union-find** tracks the groups; stop at V − 1 edges.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'The cheapest cable, pipe or road network that reaches everything.',
            'Grouping similar points (clustering): drop the most expensive tree edges.',
            'A quick estimate for route planning problems.',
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
          columns: ['Algorithm', 'Time', 'Space'],
          rows: [
            ['Prim (binary heap)', 'O(E log V)', 'O(V + E)'],
            ['Kruskal', 'O(E log E)', 'O(V + E)'],
            ['Union-find, per find', 'O(log V)', 'O(V)'],
          ],
        },
        {
          kind: 'text',
          text: 'With path compression too, union-find is nearly **O(1)** per operation. E log E and E log V are the same order, since E < V².',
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
            'It needs an **undirected** graph. For one-way edges the problem is different (an arborescence).',
            'A graph in pieces has **no spanning tree**: Kruskal’s gives a forest, Prim’s misses vertices.',
            'A minimum spanning tree is not a shortest-path tree: the path between two vertices in it can be long.',
            'With equal weights there can be several minimum trees, all with the same total.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
