import type { Quiz } from '../../schema';

/** Union-Find quiz (docs/patterns.md PT-16). Each question links to its chapter. */
export const quiz = {
  topicId: 'union-find',
  questions: [
    {
      id: 'which-roads',
      kind: 'multiple-choice',
      prompt:
        'Roads between villages open one by one. After each opening, report how many separate regions are left. Which approach fits best?',
      options: [
        { id: 'dijkstra', text: 'Dijkstra’s from one village' },
        { id: 'union-find', text: 'Union-find, taking one off for each real join' },
        { id: 'search', text: 'A new search of the map after each road' },
        { id: 'topo', text: 'A topological sort of the roads' },
      ],
      answer: 'union-find',
      explanation:
        'Links arrive one at a time, and the question comes back after each. Union-find keeps the count ready in nearly O(1) a road. A new search works, but repeats itself every time.',
      chapterId: 'spot-it',
    },
    {
      id: 'which-route',
      kind: 'multiple-choice',
      prompt:
        'A map of bus lines never changes. Find the route from one stop to another with the fewest stops. Which approach fits best?',
      options: [
        { id: 'union-find', text: 'Union-find over the stops' },
        { id: 'bfs', text: 'Breadth-first search' },
        { id: 'heap', text: 'A heap of the stops' },
        { id: 'prefix', text: 'Prefix sums over the lines' },
      ],
      answer: 'bfs',
      explanation:
        'Union-find could say whether a route exists, but not what it is or how long. The fewest stops is a job for breadth-first search.',
      chapterId: 'template',
    },
    {
      id: 'leader',
      kind: 'multiple-choice',
      prompt: 'How do you recognise a group’s leader in the parent array?',
      options: [
        { id: 'own', text: 'It’s its own parent' },
        { id: 'first', text: 'It comes first in the array' },
        { id: 'empty', text: 'Its cell is empty' },
        { id: 'most', text: 'It has the most items pointing at it' },
      ],
      answer: 'own',
      explanation:
        'Every other item points up at somebody else. A find goes up until it reaches an item that points at itself.',
      chapterId: 'groups',
    },
    {
      id: 'count-leaders',
      kind: 'multiple-choice',
      prompt: 'How many groups does this parent array hold?',
      context: 'item    A B C D E F\nparent  A A B D D F',
      options: [
        { id: 'three', text: '3' },
        { id: 'two', text: '2' },
        { id: 'four', text: '4' },
        { id: 'six', text: '6' },
      ],
      answer: 'three',
      explanation:
        'Count the items that are their own parent: A, D and F. C points at B and B at A, so all three are in A’s group.',
      chapterId: 'groups',
    },
    {
      id: 'simple-union',
      kind: 'multiple-choice',
      prompt:
        'B’s parent is A, and D’s parent is C. By the simple rule, the second leader goes under the first. What does union(B, D) change?',
      options: [
        { id: 'leader', text: 'C’s parent becomes A' },
        { id: 'item', text: 'D’s parent becomes B' },
        { id: 'mixed', text: 'D’s parent becomes A' },
        { id: 'other', text: 'A’s parent becomes C' },
      ],
      answer: 'leader',
      explanation:
        'Union joins the leaders: A leads B, and C leads D. So C goes under A, and D comes along because it still points at C.',
      chapterId: 'union-and-find',
    },
    {
      id: 'same-parent',
      kind: 'true-false',
      prompt: 'Two items with different parents can still be in the same group.',
      answer: true,
      explanation:
        'Their parents may both be under one leader further up. That’s why you compare leaders, found with find, and not the parents.',
      chapterId: 'union-and-find',
    },
    {
      id: 'after-compression',
      kind: 'multiple-choice',
      prompt:
        'The arrows go E → D → C → A, and A is the leader. After find(E) with path compression, who points straight at A?',
      options: [
        { id: 'all', text: 'C, D and E' },
        { id: 'only-e', text: 'C and E only' },
        { id: 'only-c', text: 'C only, as before' },
        { id: 'none', text: 'D and E only' },
      ],
      answer: 'all',
      explanation:
        'Every item on the way up gets pointed at the leader: E and D move, and C was there already. The next find from any of them takes one step.',
      chapterId: 'compression',
    },
    {
      id: 'rank-grows',
      kind: 'multiple-choice',
      prompt: 'With union by rank, when does a leader’s rank go up?',
      options: [
        { id: 'equal', text: 'When it’s joined by a leader of equal rank' },
        { id: 'always', text: 'At every union' },
        { id: 'higher', text: 'When it’s joined by a leader of lower rank' },
        { id: 'find', text: 'At every find' },
      ],
      answer: 'equal',
      explanation:
        'A lower tree fits under a higher one without making it any taller. Only two of equal rank add a level.',
      chapterId: 'rank',
    },
    {
      id: 'chain-cost',
      kind: 'complexity',
      prompt:
        'With neither path compression nor union by rank, how long can one find take in the worst case?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'log', text: 'O(log n)' },
        { id: 'constant', text: 'O(1)' },
        { id: 'square', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation:
        'Unlucky unions make one long chain, and a find from the bottom walks all of it. Union by rank alone brings that down to O(log n).',
      chapterId: 'rank',
    },
    {
      id: 'count-edges',
      kind: 'multiple-choice',
      prompt:
        'There are 8 vertices and 6 edges. While reading them, union returns false once. How many groups are there?',
      options: [
        { id: 'three', text: '3' },
        { id: 'two', text: '2' },
        { id: 'one', text: '1' },
        { id: 'four', text: '4' },
      ],
      answer: 'three',
      explanation:
        'Five of the six edges joined two groups, and each left one fewer: 8 − 5 = 3. The sixth was inside a group, so it changed nothing.',
      chapterId: 'count-groups',
    },
    {
      id: 'extra',
      kind: 'multiple-choice',
      prompt:
        'The edges are read in the order A–B, C–D, B–C, A–D, D–E. Which one is the extra edge?',
      options: [
        { id: 'ad', text: 'A–D' },
        { id: 'bc', text: 'B–C' },
        { id: 'de', text: 'D–E' },
        { id: 'cd', text: 'C–D' },
      ],
      answer: 'ad',
      explanation:
        'After B–C, the four vertices A, B, C and D are in one group. A–D joins two of them again, so it closes the loop.',
      chapterId: 'extra-edge',
    },
    {
      id: 'remove',
      kind: 'true-false',
      prompt: 'Union-find can undo an earlier link just as fast as it adds one.',
      answer: false,
      explanation:
        'It only keeps who leads whom, not which links made the group, so it can’t tell what would fall apart. If links are removed, search again, or read them backwards as joins.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
