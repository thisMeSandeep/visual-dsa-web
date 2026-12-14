import type { Reference } from '../../schema';

/** Backtracking cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'backtracking',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Use it when a problem wants **every** answer, or any answer that keeps to some rules, and you can build one **choice by choice**.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'What to do'],
          rows: [
            ['All the **subsets** or groups', 'Only add items after the last one'],
            ['All the **orders** or arrangements', 'Add any item not used yet'],
            ['All the ways to **reach a total**', 'Sort, and stop when one is too big'],
            ['**Fill a board** so no rule is broken', 'Check the rule before each choice'],
            ['Every way to **split** a word', 'Choose where the next piece ends'],
            ['The input is **small**, 20 or less', 'Exponential time is expected'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Building every full answer from nothing and checking it at the end. Backtracking shares the beginnings, and drops a branch as soon as it **can’t** work.',
        },
        {
          kind: 'text',
          text: 'If the question is only **how many** or **the best**, and the same smaller question keeps coming up, dynamic programming is usually faster.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        { kind: 'heading', text: 'Explore' },
        {
          kind: 'bullets',
          items: [
            'Is the path an **answer**? Save a copy of it.',
            '**For each choice** that’s allowed next:',
            '**Choose:** add it to the path.',
            '**Explore:** call the function again.',
            '**Undo:** take it off the path.',
          ],
        },
        { kind: 'heading', text: 'Variants' },
        {
          kind: 'bullets',
          items: [
            '**Subsets:** explore from i + 1. Every path is an answer.',
            '**Permutations:** skip what’s already in the path. A full path is an answer.',
            '**Target sum:** pass what’s left. Answer at 0, and break when a number is too big.',
            '**Use items again:** explore from i, not i + 1.',
            '**Repeated items:** sort, and skip one equal to the item just tried at this level.',
            '**Only one answer:** return true as soon as you find it, and stop.',
          ],
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Saving the path and not a **copy**: it’s one list, and it ends up empty.',
            'Forgetting the **undo**, or undoing only some of what the choice changed.',
            'Making the same subset **twice**, as AB and as BA.',
            'Checking the rules only at the **end**, so nothing is pruned.',
          ],
        },
      ],
    },
    {
      id: 'problems',
      title: 'Problems',
      blocks: [
        {
          kind: 'table',
          columns: ['Problem', 'Twist', 'Time', 'Space'],
          rows: [
            ['Subsets', 'Every path is an answer', 'O(n · 2ⁿ)', 'O(n)'],
            ['Permutations', 'Skip what’s used', 'O(n · n!)', 'O(n)'],
            ['Combinations that sum to a target', 'Sort, then break early', 'O(n · 2ⁿ)', 'O(n)'],
            ['Balanced brackets', 'Never close more than are open', 'O(4ⁿ / √n)', 'O(n)'],
            ['N-Queens', 'One per row; check columns, diagonals', 'O(n!)', 'O(n)'],
            [
              'Find a word in a grid',
              'Mark a cell, unmark it on the way back',
              'O(r · c · 3ᴸ)',
              'O(L)',
            ],
            ['Sudoku', 'Try each digit the rules allow', 'O(9ᵐ)', 'O(m)'],
          ],
        },
        {
          kind: 'text',
          text: 'Space leaves out the saved answers. **n** is the number of items, or pairs of brackets. The grid is **r** by **c**, the word has **L** letters, and the Sudoku has **m** empty cells.',
        },
      ],
    },
  ],
} satisfies Reference;
