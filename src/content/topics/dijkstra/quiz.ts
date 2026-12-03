import type { Quiz } from '../../schema';

/** Dijkstra quiz (ALGORITHM-CATALOG G5). Each links to its chapter. */
export const quiz = {
  topicId: 'dijkstra',
  questions: [
    {
      id: 'fewest',
      kind: 'true-false',
      prompt: 'In a weighted graph, the path with the fewest edges is always the cheapest.',
      answer: false,
      explanation:
        'Several cheap edges can cost less than one dear one. That’s why Dijkstra adds weights instead of counting edges.',
      chapterId: 'weighted',
    },
    {
      id: 'start-table',
      kind: 'multiple-choice',
      prompt: 'How does the distance table start, for a search from A?',
      options: [
        { id: 'zero-inf', text: 'A is 0, every other vertex is ∞' },
        { id: 'all-zero', text: 'Every vertex is 0' },
        { id: 'weights', text: 'Each vertex holds the weight of its edge from A' },
        { id: 'all-inf', text: 'Every vertex is ∞, A included' },
      ],
      answer: 'zero-inf',
      explanation:
        'A is 0 from itself. Nothing else has been reached yet, so its best known distance is ∞.',
      chapterId: 'distance-table',
    },
    {
      id: 'relax',
      kind: 'multiple-choice',
      prompt: 'B is settled at 3. Edge B–D has weight 5, and D’s best so far is 10. What happens?',
      options: [
        { id: 'eight', text: 'D drops to 8, via B' },
        { id: 'keep', text: 'D stays 10' },
        { id: 'five', text: 'D becomes 5' },
        { id: 'fifteen', text: 'D becomes 15' },
      ],
      answer: 'eight',
      explanation: '3 + 5 = 8 beats 10, so the edge relaxes D: its distance and via both change.',
      chapterId: 'relaxing',
    },
    {
      id: 'no-relax',
      kind: 'multiple-choice',
      prompt: 'C is settled at 6. Edge C–E has weight 4, and E’s best so far is 9. What happens?',
      options: [
        { id: 'keep', text: 'E stays 9' },
        { id: 'ten', text: 'E becomes 10' },
        { id: 'four', text: 'E becomes 4' },
        { id: 'settle', text: 'E is settled at 9' },
      ],
      answer: 'keep',
      explanation: '6 + 4 = 10 is no better than 9, so nothing changes.',
      chapterId: 'relaxing',
    },
    {
      id: 'next',
      kind: 'multiple-choice',
      prompt: 'The priority queue holds D (8), E (10) and F (14). Which vertex is settled next?',
      options: [
        { id: 'd', text: 'D' },
        { id: 'e', text: 'E' },
        { id: 'f', text: 'F' },
        { id: 'all', text: 'All three at once' },
      ],
      answer: 'd',
      explanation:
        'The closest unsettled vertex comes out first: with no negative weights, nothing can make it cheaper.',
      chapterId: 'relaxing',
    },
    {
      id: 'stale',
      kind: 'multiple-choice',
      prompt: 'B (4) comes out of the priority queue, but B was already settled at 3. What now?',
      options: [
        { id: 'skip', text: 'Skip it: it’s an old entry' },
        { id: 'update', text: 'Set B back to 4' },
        { id: 'error', text: 'Stop: the queue is broken' },
        { id: 'again', text: 'Relax B’s edges again' },
      ],
      answer: 'skip',
      explanation:
        'When B improved, a new entry was pushed instead of moving the old one. The old one is skipped.',
      chapterId: 'relaxing',
    },
    {
      id: 'time',
      kind: 'complexity',
      prompt: 'What is Dijkstra’s time complexity with a binary heap?',
      options: [
        { id: 've-log', text: 'O((V + E) log V)' },
        { id: 've', text: 'O(V + E)' },
        { id: 'v2', text: 'O(V²)' },
        { id: 've-mul', text: 'O(V × E)' },
      ],
      answer: 've-log',
      explanation:
        'Each vertex and edge leads to at most one heap push or pop, and each costs O(log V).',
      chapterId: 'relaxing',
    },
    {
      id: 'via',
      kind: 'multiple-choice',
      prompt: 'How do you rebuild the cheapest path to F after Dijkstra runs?',
      options: [
        { id: 'via', text: 'Follow the via column back from F to the start' },
        { id: 'smallest', text: 'Follow the smallest edge out of each vertex' },
        { id: 'rerun', text: 'Run Dijkstra again from F' },
        { id: 'order', text: 'Read the order vertices were settled in' },
      ],
      answer: 'via',
      explanation:
        'via holds the vertex each best distance came from. Stepping back gives the path in reverse.',
      chapterId: 'path',
    },
    {
      id: 'negative',
      kind: 'true-false',
      prompt: 'Dijkstra’s algorithm always gives the right answer with negative edge weights.',
      answer: false,
      explanation:
        'It never revisits a settled vertex, but a negative edge can make one cheaper later. Use Bellman-Ford.',
      chapterId: 'negative',
    },
  ],
} satisfies Quiz;
