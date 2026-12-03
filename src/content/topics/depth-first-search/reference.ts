import type { Reference } from '../../schema';

/** Depth-First Search cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'depth-first-search',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: '**DFS** follows one path from the start as far as it goes, then **backtracks** to the last vertex with somewhere new to go.',
        },
        { kind: 'heading', text: 'How it works' },
        {
          kind: 'bullets',
          items: [
            'Visit a vertex and mark it **visited**.',
            'For each unvisited neighbour, run DFS from it (recursion), then come back.',
            'Without recursion: pop from a **stack**, skip it if visited, push its unvisited neighbours.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Finding cycles, and checking a graph is a tree or a DAG.',
            'Counting connected components.',
            'Mazes and puzzles, topological order, backtracking searches.',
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
          columns: ['Task', 'Time', 'Space'],
          rows: [
            ['DFS from one vertex', 'O(V + E)', 'O(V)'],
            ['Cycle check', 'O(V + E)', 'O(V)'],
            ['Connected components', 'O(V + E)', 'O(V)'],
          ],
        },
        {
          kind: 'text',
          text: 'Space is the visited set plus the stack, which holds at most the current path (or up to **E** entries with an explicit stack).',
        },
      ],
    },
    {
      id: 'versus-bfs',
      title: 'DFS vs BFS',
      blocks: [
        {
          kind: 'table',
          columns: ['Aspect', 'DFS', 'BFS'],
          rows: [
            ['Holds waiting vertices in', 'Stack', 'Queue'],
            ['Explores', 'Deep first', 'Level by level'],
            ['Shortest path by edges', 'No', 'Yes'],
            ['Good for', 'Cycles, components', 'Nearest first'],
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
            'Forget the visited set and DFS loops forever on a cycle.',
            'Undirected cycle check: ignore the edge back to the **parent**.',
            'Directed cycle check: only an edge to a vertex **still on the path** is a cycle.',
            'Deep recursion can overflow the call stack on big graphs: use an explicit stack.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
