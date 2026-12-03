import type { Reference } from '../../schema';

/** Graph Basics cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'graph-basics',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **graph** is a set of **vertices** (nodes) joined by **edges**. V is the number of vertices, E of edges.',
        },
        { kind: 'heading', text: 'Words to know' },
        {
          kind: 'bullets',
          items: [
            '**Neighbours**: vertices joined by an edge.',
            '**Directed**: each edge goes one way. **Undirected**: both ways.',
            '**Weighted**: each edge has a number, such as a distance.',
            '**Degree**: how many edges a vertex has (in and out, when directed).',
            '**Path**: edges leading from one vertex to another, no vertex twice. **Cycle**: a path back to its start.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Maps and routes, networks, social links, web pages.',
            'Dependencies: courses, build steps, tasks.',
          ],
        },
      ],
    },
    {
      id: 'storing',
      title: 'Storing',
      blocks: [
        {
          kind: 'table',
          columns: ['Task', 'Matrix', 'List'],
          rows: [
            ['Space', 'O(V²)', 'O(V + E)'],
            ['Is X–Y an edge?', 'O(1)', 'O(degree of X)'],
            ['All neighbours of X', 'O(V)', 'O(degree of X)'],
            ['Add an edge', 'O(1)', 'O(1)'],
          ],
        },
        {
          kind: 'text',
          text: 'Most real graphs are **sparse** (few edges per vertex), so lists are the usual choice. Matrices suit **dense** graphs.',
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
            'In an undirected graph, add each edge to **both** ends’ lists (or both matrix cells).',
            'A graph can be **disconnected**: don’t assume every vertex is reachable from one start.',
            'Graphs can have cycles, unlike trees: anything that walks them must remember where it’s been.',
            'In a weighted graph, the path with the fewest edges isn’t always the cheapest.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
