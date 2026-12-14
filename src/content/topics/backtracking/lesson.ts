import type { LessonRecipe } from '../../schema';

/**
 * The Backtracking lesson (docs/patterns.md PT-15), in the pattern shape (§2.1): the clues, the
 * three moves on two letters, then the same walk with one thing changed each time. Subsets save
 * every path, permutations only the full ones, sums cut a branch early, and N-Queens checks a
 * rule before each choice.
 *
 * With 2, 3, 5 and 6 and a target of 8 there are two answers, and four cuts, one of which skips
 * two numbers at once. On a 4 × 4 board the search gets stuck twice, and the second time it has
 * to undo three rows.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'backtracking',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    { kind: 'setup', structure: 'subsets', input: { word: 'ABC', shown: true } },
    {
      kind: 'say',
      caption:
        'Some problems don’t want one number. They want **every** answer: all the groups, all the orders, all the ways to reach a total.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “**all possible**”, “**every combination**”, or “fill the board so that no **rule** is broken”. The input is usually small, about 20 items at most.',
    },
    {
      kind: 'say',
      caption:
        'You build an answer one choice at a time, so the choices make a **tree**. Each box is what’s chosen so far, and each line adds one more.',
    },
    {
      kind: 'say',
      caption:
        'The slow way builds every full answer from nothing, and checks the rules at the end. It repeats shared beginnings, and finishes answers that were already wrong.',
    },
    {
      kind: 'say',
      caption:
        '**Backtracking** goes through the tree with one path. It adds a choice, looks at everything that follows, then takes it back and tries the next.',
    },

    { kind: 'chapter', chapterId: 'choose-explore-undo' },
    { kind: 'setup', structure: 'subsets', input: { word: 'AB' } },
    {
      kind: 'say',
      caption:
        'There are only three moves: **choose**, **explore** and **undo**. The path is the row under the tree. Watch it grow and shrink.',
    },
    { kind: 'trace', operation: 'subsets.walk' },
    {
      kind: 'say',
      caption:
        'This is **depth-first search** on a tree you never build. Only the path is kept, so besides the answers it needs just **O(n)** space.',
    },
    {
      kind: 'say',
      caption:
        'Without the **undo**, A and B would still be in the path when the second branch starts, and every answer after that would be wrong.',
    },

    { kind: 'chapter', chapterId: 'subsets' },
    { kind: 'setup', structure: 'subsets', input: { word: 'ABC' } },
    {
      kind: 'say',
      caption:
        'What are all the **subsets** of A, B and C? Order doesn’t matter here: AB and BA are the same subset, so only one of them should be made.',
    },
    {
      kind: 'say',
      caption:
        'The fix is to only add letters that come **after** the last one chosen. B can follow A, but A can’t follow B.',
    },
    { kind: 'trace', operation: 'subsets.find' },
    {
      kind: 'say',
      caption:
        'Each letter is either in or out, so n letters have **2ⁿ** subsets. That’s 8 for three letters, and over a million for twenty.',
    },

    { kind: 'chapter', chapterId: 'permutations' },
    { kind: 'setup', structure: 'permutations', input: { word: 'ABC' } },
    {
      kind: 'say',
      caption: 'A **permutation** is an order, so now AB and BA are two different things.',
    },
    {
      kind: 'say',
      caption:
        'Two things change. Any letter **not used yet** can come next, even an earlier one. And only a **full** path is an answer.',
    },
    { kind: 'trace', operation: 'permutations.find' },
    {
      kind: 'say',
      caption:
        'This grows even faster than subsets: n letters have **n!** orders. Ten letters already have over 3 million.',
    },

    { kind: 'chapter', chapterId: 'target-sum' },
    {
      kind: 'setup',
      structure: 'combination-sum',
      input: { values: ['6', '2', '5', '3'], target: 8 },
    },
    {
      kind: 'say',
      caption:
        'Which of 6, 2, 5 and 3 add up to **8**, using each at most once? It’s the subsets tree again, with a total to watch.',
    },
    {
      kind: 'say',
      caption:
        '**Sort** the numbers first. Then when one is too big for what’s left, every number after it is too big as well.',
    },
    { kind: 'trace', operation: 'combination-sum.find' },
    {
      kind: 'say',
      caption:
        'Dropping a branch before exploring it is called **pruning**. The faded boxes were looked at but never entered, and nothing was built below them.',
    },
    {
      kind: 'say',
      caption:
        'If a number can be used **again**, explore from that same number instead of the next. If the list has **repeats**, skip a number equal to the one just tried.',
    },

    { kind: 'chapter', chapterId: 'n-queens' },
    { kind: 'setup', structure: 'n-queens', input: { n: 4 } },
    {
      kind: 'say',
      caption:
        'Put 4 **queens** on a 4 × 4 board so that none attacks another. A queen attacks along its row, its column and both diagonals.',
    },
    {
      kind: 'say',
      caption:
        'Two queens can’t share a row, so every row gets exactly one. The choice at each level is **which column** to put it in.',
    },
    { kind: 'trace', operation: 'n-queens.place' },
    {
      kind: 'say',
      caption:
        'It checked each square **before** placing a queen, so a start that couldn’t work was dropped after two or three queens, before the board was full.',
    },
    {
      kind: 'say',
      caption:
        'To check a square in one step, keep a **set** of used columns and two of used diagonals: **row − column** is the same all along one kind, **row + column** along the other.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: if the path is an answer, save a **copy**. Then for each choice that’s allowed: **choose, explore, undo**.',
    },
    {
      kind: 'say',
      caption:
        'For a new problem, settle three things: **what** can come next, **when** a path is an answer, and what tells you to **stop early**.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: saving the path itself, not a **copy**, so every answer ends up empty; forgetting to **undo**; and making the same answer twice in another order.',
    },
    {
      kind: 'say',
      caption:
        'It’s still **exponential**: pruning only cuts it down. If you need just **how many** or the **best**, and not the answers themselves, try dynamic programming.',
    },
    {
      kind: 'say',
      caption: 'Try your own letters, numbers and boards in the **Sandbox**.',
    },
  ],
};
