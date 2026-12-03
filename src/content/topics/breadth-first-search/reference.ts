import type { Reference } from '../../schema';

/** Breadth-First Search cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'breadth-first-search',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: '**BFS** explores a graph from a start vertex level by level: everything 1 edge away, then 2, and so on.',
        },
        { kind: 'heading', text: 'How it works' },
        {
          kind: 'bullets',
          items: [
            'Mark the start **seen** and put it in a **queue**.',
            'Take the front vertex and visit it.',
            'Mark each unseen neighbour seen and add it to the back of the queue.',
            'Repeat until the queue is empty.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Shortest paths by number of edges: puzzles, mazes, unweighted maps.',
            'Everything within k steps: friends of friends, nearby places.',
            'Checking what a start can reach.',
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
          columns: ['Graph stored as', 'Time', 'Space'],
          rows: [
            ['Adjacency list', 'O(V + E)', 'O(V)'],
            ['Adjacency matrix', 'O(V²)', 'O(V)'],
          ],
        },
        {
          kind: 'text',
          text: 'The queue and the seen set each hold at most **V** vertices. A matrix makes listing neighbours O(V) per vertex.',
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
            'Mark vertices seen when they **join** the queue, or they can be queued twice.',
            'BFS counts edges: for weighted shortest paths use **Dijkstra**.',
            'A vertex the start can’t reach is never visited. Run BFS again from it to cover the rest.',
            'Keep each vertex’s **parent** to rebuild the path afterwards.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
