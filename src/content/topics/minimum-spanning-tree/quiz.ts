import type { Quiz } from '../../schema';

/** Minimum Spanning Tree quiz (ALGORITHM-CATALOG G6). Each question links to its chapter. */
export const quiz = {
  topicId: 'minimum-spanning-tree',
  questions: [
    {
      id: 'edge-count',
      kind: 'multiple-choice',
      prompt: 'A connected graph has 8 vertices. How many edges does any spanning tree of it have?',
      options: [
        { id: 'seven', text: '7' },
        { id: 'eight', text: '8' },
        { id: 'nine', text: '9' },
        { id: 'depends', text: 'It depends on the weights' },
      ],
      answer: 'seven',
      explanation:
        'A tree on V vertices always has V − 1 edges: one fewer joins nothing, one more makes a cycle.',
      chapterId: 'spanning-tree',
    },
    {
      id: 'no-cycles',
      kind: 'true-false',
      prompt: 'A spanning tree can contain a cycle, as long as every vertex is joined.',
      answer: false,
      explanation:
        'A cycle means one of its edges could be dropped with every vertex still joined, so it is not a tree.',
      chapterId: 'spanning-tree',
    },
    {
      id: 'prim-next',
      kind: 'multiple-choice',
      prompt: 'The tree so far is A and C. Which edge does Prim’s algorithm add next?',
      context: 'on offer: B–C 1, A–B 4, C–D 8, C–E 10',
      options: [
        { id: 'bc', text: 'B–C' },
        { id: 'ab', text: 'A–B' },
        { id: 'cd', text: 'C–D' },
        { id: 'ce', text: 'C–E' },
      ],
      answer: 'bc',
      explanation: 'B–C is the cheapest edge on offer, and B is not in the tree yet.',
      chapterId: 'prim',
    },
    {
      id: 'prim-skip',
      kind: 'multiple-choice',
      prompt:
        'The cheapest edge on offer is A–B, but A and B are both in the tree. What does Prim’s do?',
      options: [
        { id: 'skip', text: 'Throws it away and takes the next one' },
        { id: 'take', text: 'Adds it anyway' },
        { id: 'stop', text: 'Stops: the tree is done' },
        { id: 'swap', text: 'Swaps it for a tree edge' },
      ],
      answer: 'skip',
      explanation: 'Both ends are joined already, so the edge would only make a cycle.',
      chapterId: 'prim',
    },
    {
      id: 'kruskal-order',
      kind: 'multiple-choice',
      prompt: 'In what order does Kruskal’s algorithm look at the edges?',
      options: [
        { id: 'weight', text: 'Cheapest first' },
        { id: 'start', text: 'Outward from a start vertex' },
        { id: 'heaviest', text: 'Most expensive first' },
        { id: 'drawn', text: 'In the order they were added' },
      ],
      answer: 'weight',
      explanation:
        'It sorts every edge by weight, then takes them cheapest first unless one would make a cycle.',
      chapterId: 'kruskal',
    },
    {
      id: 'kruskal-time',
      kind: 'complexity',
      prompt: 'What dominates the running time of Kruskal’s algorithm?',
      options: [
        { id: 'sort', text: 'Sorting the edges: O(E log E)' },
        { id: 'find', text: 'The finds: O(V²)' },
        { id: 'scan', text: 'Reading the edges: O(E)' },
        { id: 'pairs', text: 'Checking every pair: O(V²)' },
      ],
      answer: 'sort',
      explanation: 'The union-find work is close to O(1) per edge, so sorting is the main cost.',
      chapterId: 'kruskal',
    },
    {
      id: 'same-group',
      kind: 'multiple-choice',
      prompt: 'Kruskal’s reaches the edge C–D. Find gives group A for both C and D. What happens?',
      options: [
        { id: 'skip', text: 'Skip it: it would make a cycle' },
        { id: 'take', text: 'Take it and merge the groups' },
        { id: 'stop', text: 'Stop: the tree is complete' },
        { id: 'restart', text: 'Start again from C' },
      ],
      answer: 'skip',
      explanation: 'The same group means C and D are joined already, so C–D would close a cycle.',
      chapterId: 'union-find',
    },
    {
      id: 'union',
      kind: 'true-false',
      prompt: 'With union by size, the smaller group joins the larger one.',
      answer: true,
      explanation: 'That keeps the paths a find has to walk short: at most log₂ V steps.',
      chapterId: 'union-find',
    },
    {
      id: 'same-total',
      kind: 'true-false',
      prompt:
        'On the same graph, Prim’s and Kruskal’s always find trees with the same total weight.',
      answer: true,
      explanation:
        'Both find a minimum spanning tree. With equal weights the edges may differ, but the total is the same.',
      chapterId: 'compare',
    },
    {
      id: 'pieces',
      kind: 'multiple-choice',
      prompt: 'What does Kruskal’s algorithm give for a graph in two pieces?',
      options: [
        { id: 'forest', text: 'A spanning forest: one tree per piece' },
        { id: 'tree', text: 'A spanning tree with a gap' },
        { id: 'error', text: 'Nothing: it fails at the start' },
        { id: 'cycle', text: 'A tree with one cycle' },
      ],
      answer: 'forest',
      explanation: 'It runs out of edges with two groups left, each joined as cheaply as possible.',
      chapterId: 'kruskal',
    },
  ],
} satisfies Quiz;
