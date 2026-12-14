import type { Quiz } from '../../schema';

/** Backtracking quiz (docs/patterns.md PT-15). Each question links to its chapter. */
export const quiz = {
  topicId: 'backtracking',
  questions: [
    {
      id: 'which-seats',
      kind: 'multiple-choice',
      prompt:
        'Six guests sit in a row, and some of them can’t sit side by side. List every seating that works. Which approach fits best?',
      options: [
        { id: 'sort', text: 'Sort the guests, then scan once' },
        { id: 'backtrack', text: 'Backtracking, one seat at a time' },
        { id: 'heap', text: 'A heap of the guests' },
        { id: 'window', text: 'A sliding window over the row' },
      ],
      answer: 'backtrack',
      explanation:
        '“List every” and a rule to keep are the clues, and six is small. Fill a seat, go on to the next, and undo. If two neighbours can’t sit together, drop that start at once.',
      chapterId: 'spot-it',
    },
    {
      id: 'which-count',
      kind: 'multiple-choice',
      prompt:
        'You need only the number of ways to pay 5,000 cents with five kinds of coin, not the ways themselves. Which approach fits best?',
      options: [
        { id: 'backtrack', text: 'Backtracking, counting the answers' },
        { id: 'dp', text: 'Dynamic programming' },
        { id: 'pointers', text: 'Two pointers' },
        { id: 'binary', text: 'Binary search on the number of coins' },
      ],
      answer: 'dp',
      explanation:
        'Backtracking would visit each way one by one, and there are far too many. Counting can reuse smaller answers, such as the ways to pay 4,999. Backtracking is for when you need the answers themselves.',
      chapterId: 'template',
    },
    {
      id: 'three-moves',
      kind: 'multiple-choice',
      prompt: 'What are the three moves inside the loop, in order?',
      options: [
        { id: 'ceu', text: 'Choose, explore, undo' },
        { id: 'ecu', text: 'Explore, choose, undo' },
        { id: 'cue', text: 'Choose, undo, explore' },
        { id: 'uce', text: 'Undo, choose, explore' },
      ],
      answer: 'ceu',
      explanation:
        'Add the choice, look at everything that follows from it, then take it back. After the undo, the path is just as it was, ready for the next choice.',
      chapterId: 'choose-explore-undo',
    },
    {
      id: 'why-undo',
      kind: 'multiple-choice',
      prompt: 'In the subsets code for A and B, the undo line is missing. What does it return?',
      options: [
        { id: 'extra', text: '{}, A, AB, ABB' },
        { id: 'right', text: '{}, A, AB, B' },
        { id: 'short', text: '{}, A, AB' },
        { id: 'forever', text: 'Nothing: it never ends' },
      ],
      answer: 'extra',
      explanation:
        'After A and AB, the path is still AB when the first loop moves on to B. So it saves ABB instead of B. The loops still end, since nothing about them depends on the path.',
      chapterId: 'choose-explore-undo',
    },
    {
      id: 'space',
      kind: 'complexity',
      prompt: 'How much space does finding all subsets of n items need, besides the saved answers?',
      options: [
        { id: 'linear', text: 'O(n)' },
        { id: 'exponential', text: 'O(2ⁿ)' },
        { id: 'constant', text: 'O(1)' },
        { id: 'quadratic', text: 'O(n²)' },
      ],
      answer: 'linear',
      explanation:
        'The tree is never stored. There’s one path of up to n items, and a call waiting for each of them.',
      chapterId: 'choose-explore-undo',
    },
    {
      id: 'how-many-subsets',
      kind: 'multiple-choice',
      prompt: 'How many subsets do 5 different items have, with the empty one?',
      options: [
        { id: 'thirty-two', text: '32' },
        { id: 'twenty-five', text: '25' },
        { id: 'one-twenty', text: '120' },
        { id: 'ten', text: '10' },
      ],
      answer: 'thirty-two',
      explanation:
        'Each item is either in or out: 2 × 2 × 2 × 2 × 2 = 32. 120 is 5!, the number of orders.',
      chapterId: 'subsets',
    },
    {
      id: 'next-subset',
      kind: 'multiple-choice',
      prompt:
        'The search for subsets of A, B, C, D has just saved ABD. Which one does it save next?',
      options: [
        { id: 'ac', text: 'AC' },
        { id: 'abc', text: 'ABC' },
        { id: 'b', text: 'B' },
        { id: 'ad', text: 'AD' },
      ],
      answer: 'ac',
      explanation:
        'Nothing comes after D, so it undoes D. Nothing is left to add to AB either, so it undoes B. Back at A, the next letter after B is C: AC.',
      chapterId: 'subsets',
    },
    {
      id: 'perm-change',
      kind: 'multiple-choice',
      prompt: 'What has to change in the subsets code to find permutations instead?',
      options: [
        {
          id: 'both',
          text: 'Loop over every unused item, and save only full paths',
        },
        { id: 'sort', text: 'Sort the items first' },
        { id: 'undo', text: 'Leave out the undo' },
        { id: 'again', text: 'Explore from i instead of i + 1' },
      ],
      answer: 'both',
      explanation:
        'In an order, an earlier item can follow a later one, so the loop can’t start after the last item. And a path with only some of the items isn’t an order of all of them yet.',
      chapterId: 'permutations',
    },
    {
      id: 'sum-break',
      kind: 'multiple-choice',
      prompt:
        'The numbers are sorted: 2, 4, 7, 9. With 5 left to make, the loop reaches 7. What should it do?',
      options: [
        { id: 'break', text: 'End the loop: 9 is too big as well' },
        { id: 'continue', text: 'Skip 7 and try 9' },
        { id: 'explore', text: 'Explore 7, and check the total later' },
        { id: 'save', text: 'Save the path as an answer' },
      ],
      answer: 'break',
      explanation:
        'In sorted order, every number after one that’s too big is too big too. That’s why it’s worth sorting first.',
      chapterId: 'target-sum',
    },
    {
      id: 'pruning',
      kind: 'true-false',
      prompt: 'Pruning can make a search miss an answer it would have found without it.',
      answer: false,
      explanation:
        'Not if it’s done right. You only prune a branch that can’t hold an answer. A total that’s already too big only gets bigger, as long as there are no negative numbers.',
      chapterId: 'target-sum',
    },
    {
      id: 'queens-safe',
      kind: 'multiple-choice',
      prompt:
        'Queens (Q) stand in rows 0 and 1, and columns count from 0. Which column in row 2 is safe?',
      context: 'Q . . . .\n. . Q . .\n. . . . .',
      options: [
        { id: 'four', text: 'Column 4' },
        { id: 'one', text: 'Column 1' },
        { id: 'two', text: 'Column 2' },
        { id: 'three', text: 'Column 3' },
      ],
      answer: 'four',
      explanation:
        'The top queen attacks columns 0 and 2 in this row. The other attacks column 2, straight down, and columns 1 and 3, on its diagonals. Only column 4 is left.',
      chapterId: 'n-queens',
    },
    {
      id: 'copy',
      kind: 'multiple-choice',
      prompt:
        'The code saves the path itself, not a copy. What does the list of answers look like?',
      options: [
        { id: 'empty', text: 'The right number of answers, all empty' },
        { id: 'fine', text: 'Correct' },
        { id: 'last', text: 'Only the last answer' },
        { id: 'reversed', text: 'Correct, but backwards' },
      ],
      answer: 'empty',
      explanation:
        'There’s only one path, so every saved answer is the same list. By the end everything has been undone, and they all show it empty. Save a copy each time.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
