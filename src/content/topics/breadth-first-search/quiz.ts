import type { Quiz } from '../../schema';

/** The graph most questions ask about, drawn in the question's mono block. */
const GRAPH = '    B ─── D\n   /     /│ \\\n  A     / │  F\n   \\   /  │ /\n    C ─── E';

/** Breadth-First Search quiz (ALGORITHM-CATALOG G2). Each links to its chapter. */
export const quiz = {
  topicId: 'breadth-first-search',
  questions: [
    {
      id: 'order',
      kind: 'multiple-choice',
      prompt: 'In what order does BFS from A visit the vertices? Neighbours go in A–Z order.',
      context: GRAPH,
      options: [
        { id: 'level', text: 'A, B, C, D, E, F' },
        { id: 'deep', text: 'A, B, D, C, E, F' },
        { id: 'alpha-back', text: 'A, C, E, F, D, B' },
        { id: 'ends', text: 'A, F, B, C, D, E' },
      ],
      answer: 'level',
      explanation:
        'Level 1 is B and C, level 2 is D and E, level 3 is F. A, B, D, C… is depth-first.',
      chapterId: 'levels',
    },
    {
      id: 'structure',
      kind: 'multiple-choice',
      prompt: 'Which structure holds the vertices BFS has found but not yet visited?',
      options: [
        { id: 'queue', text: 'A queue' },
        { id: 'stack', text: 'A stack' },
        { id: 'heap', text: 'A heap' },
        { id: 'array', text: 'A sorted array' },
      ],
      answer: 'queue',
      explanation:
        'First found, first visited: a queue keeps the levels in order. A stack would give depth-first.',
      chapterId: 'queue',
    },
    {
      id: 'next-out',
      kind: 'multiple-choice',
      prompt: 'BFS from A has visited A and B. The queue is C, D. Which vertex is visited next?',
      context: GRAPH,
      options: [
        { id: 'c', text: 'C' },
        { id: 'd', text: 'D' },
        { id: 'e', text: 'E' },
        { id: 'f', text: 'F' },
      ],
      answer: 'c',
      explanation: 'C joined the queue before D, so it comes off the front first.',
      chapterId: 'queue',
    },
    {
      id: 'mark-early',
      kind: 'true-false',
      prompt: 'BFS marks a vertex as seen when it joins the queue, not when it’s visited.',
      answer: true,
      explanation: 'Marking it when found stops a second edge from adding it to the queue again.',
      chapterId: 'visited',
    },
    {
      id: 'no-mark',
      kind: 'multiple-choice',
      prompt: 'What goes wrong if BFS never marks vertices on a graph with a cycle?',
      options: [
        { id: 'forever', text: 'It keeps queueing the same vertices and never stops' },
        { id: 'wrong-order', text: 'It visits the levels in the wrong order' },
        { id: 'skips', text: 'It skips the start vertex' },
        { id: 'fine', text: 'Nothing: the queue keeps order anyway' },
      ],
      answer: 'forever',
      explanation:
        'Round a cycle, each vertex finds the next again and again. The seen mark breaks the loop.',
      chapterId: 'visited',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'What is the time complexity of BFS with an adjacency list?',
      options: [
        { id: 've', text: 'O(V + E)' },
        { id: 'v2', text: 'O(V²)' },
        { id: 've-mul', text: 'O(V × E)' },
        { id: 'logv', text: 'O(log V)' },
      ],
      answer: 've',
      explanation:
        'Each vertex goes through the queue once, and each edge is checked once from each end.',
      chapterId: 'visited',
    },
    {
      id: 'distance',
      kind: 'multiple-choice',
      prompt: 'How many edges are on the shortest path from A to F?',
      context: GRAPH,
      options: [
        { id: 'three', text: '3' },
        { id: 'two', text: '2' },
        { id: 'four', text: '4' },
        { id: 'five', text: '5' },
      ],
      answer: 'three',
      explanation: 'F is on level 3: for example A → B → D → F.',
      chapterId: 'shortest-path',
    },
    {
      id: 'weighted',
      kind: 'true-false',
      prompt: 'BFS finds the cheapest path in a weighted graph.',
      answer: false,
      explanation:
        'BFS counts edges, not weights. Two cheap edges can beat one dear one: use Dijkstra’s algorithm.',
      chapterId: 'shortest-path',
    },
    {
      id: 'tree-edges',
      kind: 'multiple-choice',
      prompt: 'A connected graph has 6 vertices. How many edges are in its BFS tree?',
      options: [
        { id: 'five', text: '5' },
        { id: 'six', text: '6' },
        { id: 'seven', text: '7' },
        { id: 'depends', text: 'It depends on the edges' },
      ],
      answer: 'five',
      explanation: 'Every vertex but the start is found through exactly one edge: 6 − 1 = 5.',
      chapterId: 'bfs-tree',
    },
  ],
} satisfies Quiz;
