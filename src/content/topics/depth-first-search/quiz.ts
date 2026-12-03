import type { Quiz } from '../../schema';

/** The graph most questions ask about, drawn in the question's mono block. */
const GRAPH = '    B ─── D\n   /     /│ \\\n  A     / │  F\n   \\   /  │ /\n    C ─── E';

/** Depth-First Search quiz (ALGORITHM-CATALOG G3). Each links to its chapter. */
export const quiz = {
  topicId: 'depth-first-search',
  questions: [
    {
      id: 'order',
      kind: 'multiple-choice',
      prompt: 'In what order does DFS from A visit the vertices? Neighbours go in A–Z order.',
      context: GRAPH,
      options: [
        { id: 'deep', text: 'A, B, D, C, E, F' },
        { id: 'level', text: 'A, B, C, D, E, F' },
        { id: 'right', text: 'A, C, E, F, D, B' },
        { id: 'skip', text: 'A, B, D, F, E, C' },
      ],
      answer: 'deep',
      explanation:
        'A → B → D, then D’s first unvisited neighbour, C, then E, then F. A, B, C… is breadth-first.',
      chapterId: 'deep',
    },
    {
      id: 'backtrack',
      kind: 'multiple-choice',
      prompt: 'What does DFS do at a vertex whose neighbours are all visited?',
      options: [
        { id: 'back', text: 'Backtracks to the vertex it came from' },
        { id: 'restart', text: 'Starts again from the first vertex' },
        { id: 'stop', text: 'Stops the whole search' },
        { id: 'revisit', text: 'Visits a neighbour again' },
      ],
      answer: 'back',
      explanation: 'Its call returns, so the search carries on where the previous vertex left off.',
      chapterId: 'deep',
    },
    {
      id: 'structure',
      kind: 'multiple-choice',
      prompt: 'Which structure turns DFS into a loop with no recursion?',
      options: [
        { id: 'stack', text: 'A stack' },
        { id: 'queue', text: 'A queue' },
        { id: 'heap', text: 'A heap' },
        { id: 'hash', text: 'A hash table' },
      ],
      answer: 'stack',
      explanation: 'A stack does the call stack’s job: last in, first out. A queue would give BFS.',
      chapterId: 'stack',
    },
    {
      id: 'reverse-push',
      kind: 'true-false',
      prompt:
        'With an explicit stack, pushing a vertex’s neighbours last first makes the first neighbour come off next.',
      answer: true,
      explanation: 'The last one pushed is on top, so it’s popped first.',
      chapterId: 'stack',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'What is the time complexity of DFS with an adjacency list?',
      options: [
        { id: 've', text: 'O(V + E)' },
        { id: 'v2', text: 'O(V²)' },
        { id: 'two-v', text: 'O(2ⱽ)' },
        { id: 'logv', text: 'O(log V)' },
      ],
      answer: 've',
      explanation:
        'The visited set means each vertex is visited once, and each edge checked twice.',
      chapterId: 'visited',
    },
    {
      id: 'no-visited',
      kind: 'true-false',
      prompt: 'DFS without a visited set still finishes on a graph with a cycle.',
      answer: false,
      explanation: 'It would go round and round the cycle, calling itself forever.',
      chapterId: 'visited',
    },
    {
      id: 'cycle-sign',
      kind: 'multiple-choice',
      prompt: 'In an undirected graph, what tells DFS it has found a cycle?',
      options: [
        {
          id: 'back-edge',
          text: 'An edge to a vertex on the current path, other than the one it came from',
        },
        { id: 'any-visited', text: 'Any edge to a visited vertex, even the one it came from' },
        { id: 'dead-end', text: 'A vertex with no unvisited neighbours' },
        { id: 'degree', text: 'A vertex with degree 3' },
      ],
      answer: 'back-edge',
      explanation:
        'The edge it just came along leads back to its parent, but that’s not a cycle. Any other edge onto the path closes one.',
      chapterId: 'cycles',
    },
    {
      id: 'tree-cycle',
      kind: 'true-false',
      prompt: 'A connected graph with V vertices and V − 1 edges has no cycle.',
      answer: true,
      explanation:
        'That’s a tree: connected, with exactly the edges a DFS needs to reach everything.',
      chapterId: 'cycles',
    },
    {
      id: 'components',
      kind: 'multiple-choice',
      prompt: 'How many connected components does this graph have?',
      context: 'A ─ B    D ─ E    G\n|\nC        F',
      options: [
        { id: 'three', text: '3' },
        { id: 'two', text: '2' },
        { id: 'four', text: '4' },
        { id: 'seven', text: '7' },
      ],
      answer: 'four',
      explanation:
        'A, B, C are one piece; D, E another; F and G have no edges, so each is a piece on its own.',
      chapterId: 'components',
    },
  ],
} satisfies Quiz;
