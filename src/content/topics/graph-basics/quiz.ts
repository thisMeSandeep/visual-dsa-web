import type { Quiz } from '../../schema';

/** The graph most questions ask about, drawn in the question's mono block. */
const GRAPH = 'A ─── B ─── C\n \\   /      │\n  \\ /       │\n   D ────── E';

/** Graph Basics quiz (ALGORITHM-CATALOG G1). Each links to its chapter. */
export const quiz = {
  topicId: 'graph-basics',
  questions: [
    {
      id: 'parts',
      kind: 'multiple-choice',
      prompt: 'What is a graph made of?',
      options: [
        { id: 'vertices-edges', text: 'Vertices and the edges joining them' },
        { id: 'root-children', text: 'A root and its children' },
        { id: 'keys-values', text: 'Keys and values' },
        { id: 'rows', text: 'Rows and columns' },
      ],
      answer: 'vertices-edges',
      explanation:
        'Vertices (or nodes) are the things; edges are the links between them. Trees are a special case.',
      chapterId: 'vertices-edges',
    },
    {
      id: 'neighbours',
      kind: 'multiple-choice',
      prompt: 'Which vertices are B’s neighbours?',
      context: GRAPH,
      options: [
        { id: 'acd', text: 'A, C and D' },
        { id: 'ac', text: 'A and C' },
        { id: 'all', text: 'A, C, D and E' },
        { id: 'd', text: 'D only' },
      ],
      answer: 'acd',
      explanation: 'A neighbour is one edge away. B has edges to A, C and D, but not to E.',
      chapterId: 'vertices-edges',
    },
    {
      id: 'one-way',
      kind: 'true-false',
      prompt: 'In a directed graph, the edge A→B also lets you go from B to A.',
      answer: false,
      explanation: 'A directed edge goes one way. Going back would need a second edge, B→A.',
      chapterId: 'directed',
    },
    {
      id: 'weight',
      kind: 'multiple-choice',
      prompt: 'What might an edge’s weight stand for on a map of roads?',
      options: [
        { id: 'distance', text: 'The length of the road' },
        { id: 'count', text: 'How many roads meet at a town' },
        { id: 'name', text: 'The town’s name' },
        { id: 'direction', text: 'Which way the road goes' },
      ],
      answer: 'distance',
      explanation:
        'A weight is a number on an edge: a distance, a time or a cost. Direction is a separate idea.',
      chapterId: 'weighted',
    },
    {
      id: 'matrix-space',
      kind: 'complexity',
      prompt: 'How much space does an adjacency matrix take for V vertices?',
      options: [
        { id: 'v2', text: 'O(V²)' },
        { id: 've', text: 'O(V + E)' },
        { id: 'v', text: 'O(V)' },
        { id: 'e', text: 'O(E)' },
      ],
      answer: 'v2',
      explanation: 'It’s a V × V grid, whatever the number of edges: mostly 0s in a sparse graph.',
      chapterId: 'representations',
    },
    {
      id: 'list-space',
      kind: 'complexity',
      prompt: 'How much space does an adjacency list take?',
      options: [
        { id: 've', text: 'O(V + E)' },
        { id: 'v2', text: 'O(V²)' },
        { id: 'e2', text: 'O(E²)' },
        { id: 'one', text: 'O(1)' },
      ],
      answer: 've',
      explanation:
        'One list per vertex, plus one entry per edge end (two per edge when undirected).',
      chapterId: 'representations',
    },
    {
      id: 'check-pair',
      kind: 'multiple-choice',
      prompt:
        'You often need to ask “is there an edge from X to Y?”. Which layout answers in O(1)?',
      options: [
        { id: 'matrix', text: 'Adjacency matrix' },
        { id: 'list', text: 'Adjacency list' },
        { id: 'both', text: 'Both' },
        { id: 'neither', text: 'Neither' },
      ],
      answer: 'matrix',
      explanation:
        'The matrix reads one cell, row X, column Y. A list has to search X’s list, up to its degree.',
      chapterId: 'representations',
    },
    {
      id: 'degree',
      kind: 'multiple-choice',
      prompt: 'What is the degree of D?',
      context: GRAPH,
      options: [
        { id: 'three', text: '3' },
        { id: 'two', text: '2' },
        { id: 'four', text: '4' },
        { id: 'one', text: '1' },
      ],
      answer: 'three',
      explanation: 'D has three edges: to A, B and E.',
      chapterId: 'degree-paths-cycles',
    },
    {
      id: 'degree-sum',
      kind: 'true-false',
      prompt:
        'In an undirected graph, the degrees of all vertices add up to twice the number of edges.',
      answer: true,
      explanation: 'Every edge has two ends, so it adds 1 to the degree of each.',
      chapterId: 'degree-paths-cycles',
    },
    {
      id: 'cycle',
      kind: 'multiple-choice',
      prompt: 'Which walk is a cycle?',
      context: GRAPH,
      options: [
        { id: 'abda', text: 'A → B → D → A' },
        { id: 'abce', text: 'A → B → C → E' },
        { id: 'aba', text: 'A → B → A' },
        { id: 'de', text: 'D → E' },
      ],
      answer: 'abda',
      explanation:
        'A cycle comes back to its start without reusing an edge. A → B → A uses the same edge twice.',
      chapterId: 'degree-paths-cycles',
    },
  ],
} satisfies Quiz;
