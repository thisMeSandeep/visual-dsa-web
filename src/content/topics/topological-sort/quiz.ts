import type { Quiz } from '../../schema';

/** The courses most questions ask about, as edges in the question's mono block. */
const COURSES = 'A→C  B→C  B→D\nC→E  D→E  E→F';

/** Topological Sort quiz (ALGORITHM-CATALOG G4). Each links to its chapter. */
export const quiz = {
  topicId: 'topological-sort',
  questions: [
    {
      id: 'definition',
      kind: 'multiple-choice',
      prompt: 'What is a topological order?',
      options: [
        { id: 'forward', text: 'A list of all vertices where every edge points forward' },
        { id: 'sorted', text: 'The vertices sorted by label' },
        { id: 'shortest', text: 'The shortest path through every vertex' },
        { id: 'bfs', text: 'The order BFS visits the vertices in' },
      ],
      answer: 'forward',
      explanation: 'If A→C is an edge, A comes before C. Every “this before that” is kept.',
      chapterId: 'dependencies',
    },
    {
      id: 'valid',
      kind: 'multiple-choice',
      prompt: 'Which is a valid topological order?',
      context: COURSES,
      options: [
        { id: 'badcef', text: 'B, A, D, C, E, F' },
        { id: 'acbdef', text: 'A, C, B, D, E, F' },
        { id: 'abcefd', text: 'A, B, C, E, F, D' },
        { id: 'fedcba', text: 'F, E, D, C, B, A' },
      ],
      answer: 'badcef',
      explanation: 'C needs both A and B first, and E needs C and D. A, C, B… puts C before B.',
      chapterId: 'dependencies',
    },
    {
      id: 'in-degree',
      kind: 'multiple-choice',
      prompt: 'What is the in-degree of E?',
      context: COURSES,
      options: [
        { id: 'two', text: '2' },
        { id: 'one', text: '1' },
        { id: 'three', text: '3' },
        { id: 'zero', text: '0' },
      ],
      answer: 'two',
      explanation: 'Two edges come into E, from C and from D. E→F goes out, so it doesn’t count.',
      chapterId: 'in-degree',
    },
    {
      id: 'first',
      kind: 'multiple-choice',
      prompt: 'Which vertices can go first?',
      context: COURSES,
      options: [
        { id: 'ab', text: 'A and B' },
        { id: 'a', text: 'A only' },
        { id: 'f', text: 'F' },
        { id: 'any', text: 'Any of them' },
      ],
      answer: 'ab',
      explanation: 'Only vertices with in-degree 0 have nothing that must come before them.',
      chapterId: 'in-degree',
    },
    {
      id: 'kahn-queue',
      kind: 'multiple-choice',
      prompt: 'In Kahn’s algorithm, when does a vertex join the queue?',
      options: [
        { id: 'zero', text: 'When its in-degree drops to 0' },
        { id: 'visited', text: 'When one of its neighbours is taken' },
        { id: 'start', text: 'All at the start' },
        { id: 'leaf', text: 'When it has no edges going out' },
      ],
      answer: 'zero',
      explanation:
        'In-degree 0 means everything it waits for is already in the order, so it’s free to go.',
      chapterId: 'kahn',
    },
    {
      id: 'unique',
      kind: 'true-false',
      prompt: 'A directed graph with no cycle has exactly one topological order.',
      answer: false,
      explanation:
        'Often several work: when more than one vertex has in-degree 0, any of them can go next.',
      chapterId: 'kahn',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'What is the time complexity of Kahn’s algorithm?',
      options: [
        { id: 've', text: 'O(V + E)' },
        { id: 'vlogv', text: 'O(V log V)' },
        { id: 'v2', text: 'O(V²)' },
        { id: 've-mul', text: 'O(V × E)' },
      ],
      answer: 've',
      explanation:
        'Counting in-degrees reads every edge once; each vertex is queued once and each edge removed once.',
      chapterId: 'kahn',
    },
    {
      id: 'cycle',
      kind: 'true-false',
      prompt: 'A directed graph with a cycle has no topological order.',
      answer: true,
      explanation:
        'Round a cycle, each vertex must come before the next, and the last before the first.',
      chapterId: 'cycle',
    },
    {
      id: 'detect',
      kind: 'multiple-choice',
      prompt: 'How does Kahn’s algorithm show there’s a cycle?',
      options: [
        { id: 'short', text: 'The queue empties with vertices still left' },
        { id: 'twice', text: 'A vertex is taken twice' },
        { id: 'negative', text: 'An in-degree goes below 0' },
        { id: 'never', text: 'It can’t tell' },
      ],
      answer: 'short',
      explanation:
        'Vertices on a cycle never reach in-degree 0, so they never join the queue: fewer than V come out.',
      chapterId: 'cycle',
    },
  ],
} satisfies Quiz;
