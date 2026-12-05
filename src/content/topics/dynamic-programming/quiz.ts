import type { Quiz } from '../../schema';

/** Dynamic Programming quiz (ALGORITHM-CATALOG A12). Each question links to its chapter. */
export const quiz = {
  topicId: 'dynamic-programming',
  questions: [
    {
      id: 'recurrence',
      kind: 'multiple-choice',
      prompt: 'Taking 1 or 2 stairs at a time, how many ways are there up 6 stairs?',
      context: 'ways: 1 1 2 3 5 8 for 0 to 5 stairs',
      options: [
        { id: 'thirteen', text: '13' },
        { id: 'eleven', text: '11' },
        { id: 'sixteen', text: '16' },
        { id: 'twelve', text: '12' },
      ],
      answer: 'thirteen',
      explanation: 'ways(6) = ways(5) + ways(4) = 8 + 5 = 13: the last move was 1 stair or 2.',
      chapterId: 'stairs',
    },
    {
      id: 'overlap',
      kind: 'true-false',
      prompt: 'Plain recursion for climbing stairs works out ways(2) only once.',
      answer: false,
      explanation:
        'Without a memo, every call starts from scratch, so small answers like ways(2) are worked out many times.',
      chapterId: 'overlap',
    },
    {
      id: 'naive-time',
      kind: 'complexity',
      prompt: 'How does plain recursion for climbing stairs grow with n?',
      options: [
        { id: 'exp', text: 'O(1.6ⁿ), exponential' },
        { id: 'linear', text: 'O(n)' },
        { id: 'quadratic', text: 'O(n²)' },
        { id: 'log', text: 'O(log n)' },
      ],
      answer: 'exp',
      explanation: 'The number of calls grows like the Fibonacci numbers, about 1.6× per stair.',
      chapterId: 'overlap',
    },
    {
      id: 'memo',
      kind: 'multiple-choice',
      prompt: 'What does memoisation add to a recursive solution?',
      options: [
        { id: 'store', text: 'It stores each answer and reads it back when asked again' },
        { id: 'loop', text: 'It replaces the recursion with a loop' },
        { id: 'sort', text: 'It sorts the subproblems first' },
        { id: 'greedy', text: 'It takes the best-looking choice at each step' },
      ],
      answer: 'store',
      explanation:
        'Top down, the recursion stays; a memo means each subproblem is worked out only once.',
      chapterId: 'memo',
    },
    {
      id: 'memo-time',
      kind: 'complexity',
      prompt: 'With a memo, how long does climbing stairs take for n stairs?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'exp', text: 'O(2ⁿ)' },
        { id: 'nlogn', text: 'O(n log n)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation: 'There are n + 1 answers, each worked out once with one addition.',
      chapterId: 'memo',
    },
    {
      id: 'order',
      kind: 'multiple-choice',
      prompt: 'Filling a table bottom up, what must be true of the order?',
      options: [
        { id: 'sources', text: 'Every cell a value is read from is filled before it' },
        { id: 'answer', text: 'The answer cell is filled first' },
        { id: 'rows', text: 'Rows must always go top to bottom' },
        { id: 'any', text: 'Any order works' },
      ],
      answer: 'sources',
      explanation:
        'Tabulation has no recursion to fetch a missing answer, so a cell’s sources must already be there.',
      chapterId: 'table',
    },
    {
      id: 'knapsack-cell',
      kind: 'multiple-choice',
      prompt:
        'In the knapsack table, item C weighs 3 and is worth 4. Which two cells decide its cell at capacity 5?',
      options: [
        { id: 'both', text: 'The cell above, and the row above at capacity 2' },
        { id: 'left', text: 'The cell to the left, and the cell above' },
        { id: 'diag', text: 'Only the cell up and to the left' },
        { id: 'row', text: 'Every cell in the row above' },
      ],
      answer: 'both',
      explanation:
        'Leave C: the cell above. Take C: 4 plus the best for capacity 5 − 3 = 2 without C, in the row above.',
      chapterId: 'knapsack',
    },
    {
      id: 'knapsack-greedy',
      kind: 'true-false',
      prompt:
        'For the 0/1 knapsack, taking the items with the best value per weight first always gives the best total.',
      answer: false,
      explanation:
        'With A (1, 2), B (2, 3), C (3, 4) and capacity 5, that takes A and B for 5; B and C give 7.',
      chapterId: 'knapsack',
    },
    {
      id: 'lcs-match',
      kind: 'multiple-choice',
      prompt:
        'In the subsequence table, the row’s letter and the column’s letter match. The cell is…',
      options: [
        { id: 'diag', text: 'The cell up and to the left, plus 1' },
        { id: 'max', text: 'The larger of above and left' },
        { id: 'above', text: 'The cell above, plus 1' },
        { id: 'one', text: 'Always 1' },
      ],
      answer: 'diag',
      explanation:
        'The matching letter ends a common subsequence of both shorter words, so it adds one to that answer.',
      chapterId: 'lcs',
    },
    {
      id: 'lcs-time',
      kind: 'complexity',
      prompt: 'How long does the longest common subsequence take for words of length m and n?',
      options: [
        { id: 'mn', text: 'O(m · n)' },
        { id: 'sum', text: 'O(m + n)' },
        { id: 'exp', text: 'O(2ᵐ)' },
        { id: 'log', text: 'O(m log n)' },
      ],
      answer: 'mn',
      explanation: 'The table has (m + 1) × (n + 1) cells, each filled in O(1).',
      chapterId: 'lcs',
    },
  ],
} satisfies Quiz;
