import type { LessonRecipe } from '../../schema';

/**
 * The Dynamic Programming lesson (ALGORITHM-CATALOG A12). Climbing stairs is worked out three
 * ways on one table: plain recursion fills only the bottom row, counting how often each answer is
 * worked out; a memo fills the top row top down; tabulation fills it left to right. Then two
 * two-dimensional tables, each filled and then read back.
 *
 *   stairs, n = 5:     ways 1 1 2 3 5 8; plain recursion makes 15 calls, memo 9
 *   knapsack, W = 5:   A (1, 2), B (2, 3), C (3, 4) → B and C, value 7 (greedy by value per
 *                      weight takes A and B, value 5)
 *   LCS:               CODE and CORE → COE
 */
const STAIRS = { n: 5 };
const KNAPSACK = {
  items: [
    { weight: 1, value: 2 },
    { weight: 2, value: 3 },
    { weight: 3, value: 4 },
  ],
  capacity: 5,
};
const WORDS = { a: 'CODE', b: 'CORE' };

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'dynamic-programming',
  segments: [
    { kind: 'chapter', chapterId: 'stairs' },
    { kind: 'setup', structure: 'dp-stairs', input: STAIRS },
    {
      kind: 'say',
      caption:
        'How many ways are there up **5 stairs**, taking 1 or 2 at a time? Listing them all gets out of hand quickly.',
    },
    {
      kind: 'say',
      caption:
        'Look at the last move instead. It was 1 stair, from stair 4, or 2 stairs, from stair 3. So **ways(5) = ways(4) + ways(3)**.',
    },
    {
      kind: 'say',
      caption:
        'The answer is built from answers to **smaller problems** of the same kind. With 0 or 1 stairs there is just 1 way: the base cases.',
    },
    {
      kind: 'say',
      caption:
        'The table has a column per stair count. The top row will hold the answers; the bottom row counts how many times each one is worked out.',
    },

    { kind: 'chapter', chapterId: 'overlap' },
    {
      kind: 'say',
      caption:
        'First, plain recursion: ways(n) calls ways(n − 1) and ways(n − 2), and keeps nothing. Watch the bottom row.',
    },
    { kind: 'trace', operation: 'dp-stairs.naive' },
    {
      kind: 'say',
      caption:
        'The same small problems come up again and again: they **overlap**. The calls grow by about 1.6× per stair, so 30 stairs take over a million.',
    },

    { kind: 'chapter', chapterId: 'memo' },
    {
      kind: 'say',
      caption:
        'The fix: write each answer down the first time, and read it back after that. The top row becomes a **memo**.',
    },
    {
      kind: 'say',
      caption:
        'It is the same recursion, starting from the top: ways(5) asks for ways(4), which asks for ways(3)… A **?** marks an answer still being worked out.',
    },
    { kind: 'trace', operation: 'dp-stairs.memo' },
    {
      kind: 'say',
      caption:
        'Every answer was worked out **once**: the bottom row is all 1s. That is **memoisation**, or top-down dynamic programming. n answers, O(1) work each: **O(n)**.',
    },

    { kind: 'chapter', chapterId: 'table' },
    {
      kind: 'say',
      caption:
        'The memo filled in from the left anyway. So skip the recursion: start with the base cases and fill the row **left to right**.',
    },
    { kind: 'trace', operation: 'dp-stairs.tabulate' },
    {
      kind: 'say',
      caption:
        'This is **tabulation**, or bottom-up. Each cell reads cells already filled. No call stack, and the order is easy to see.',
    },
    {
      kind: 'say',
      caption:
        'Every DP problem needs the same four things: what a cell means, how it is built from smaller cells, the **base cases**, and an order that fills sources first.',
    },

    { kind: 'chapter', chapterId: 'knapsack' },
    { kind: 'setup', structure: 'dp-knapsack', input: KNAPSACK },
    {
      kind: 'say',
      caption:
        'A bag holds weight **5**. Items A, B and C have a weight and a value, written (w, v). Take each whole or leave it: what is the most value that fits?',
    },
    {
      kind: 'say',
      caption:
        'A cell is the best value using the items down to its row, with the capacity of its column. For each item: **leave it** (the cell above) or **take it**.',
    },
    {
      kind: 'say',
      caption:
        'Taking it adds its value to the best for the capacity left over, read from the row above. The cell keeps the larger.',
    },
    { kind: 'trace', operation: 'dp-knapsack.solve' },
    {
      kind: 'say',
      caption:
        'The best is 7. But which items? Read back from the bottom-right: a cell that differs from the one above means its item was taken.',
    },
    { kind: 'trace', operation: 'dp-knapsack.pick' },
    {
      kind: 'say',
      caption:
        'Grabbing the best value per weight first takes A and B, worth only 5. DP tries both choices for every item and capacity: **O(n · W)** cells.',
    },

    { kind: 'chapter', chapterId: 'lcs' },
    { kind: 'setup', structure: 'dp-lcs', input: WORDS },
    {
      kind: 'say',
      caption:
        'A **subsequence** keeps letters in order but may skip some: COE is one of CODE. What is the longest one CODE and CORE share?',
    },
    {
      kind: 'say',
      caption:
        'A cell is the answer for the letters of CODE down to its row and of CORE up to its column. If those two last letters match, add 1 to the cell **up and to the left**.',
    },
    {
      kind: 'say',
      caption:
        'If they differ, one of them is not used, so take the larger of the cell **above** and the cell to the **left**.',
    },
    { kind: 'trace', operation: 'dp-lcs.solve' },
    {
      kind: 'say',
      caption:
        'Now read the word back from the bottom-right, following the choices backwards. Each diagonal step is a shared letter.',
    },
    { kind: 'trace', operation: 'dp-lcs.read' },
    {
      kind: 'say',
      caption:
        'Words of length m and n fill **m × n** cells, each in O(1): **O(m · n)** time. The same table, with a cost for each change, gives the edit distance used in spell checkers and diff.',
    },
  ],
};
