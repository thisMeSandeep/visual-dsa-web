import type { CheatSheet } from '../schema';

/**
 * The patterns cheat sheet (docs/patterns.md PT-11), on its own page: the clue in a
 * problem's wording, the pattern it points to and its usual time cost, grouped by what the problem
 * hands you. Each row's pattern name and link come from its topic. Each new pattern topic adds
 * its own rows.
 */
export const cheatSheet = [
  {
    id: 'arrays',
    title: 'Arrays',
    rows: [
      {
        clue: '**Sorted**, find a **pair** with a given sum',
        topicId: 'two-pointers',
        cost: 'O(n)',
      },
      { clue: 'Remove or move items **in place**', topicId: 'two-pointers', cost: 'O(n)' },
      {
        clue: '**Longest** or **shortest** run that keeps a rule',
        topicId: 'sliding-window',
        cost: 'O(n)',
      },
      { clue: 'Best total of **k in a row**', topicId: 'sliding-window', cost: 'O(n)' },
      {
        clue: '**Unsorted** pair with a sum, or **seen it before?**',
        topicId: 'hash-map-lookups',
        cost: 'O(n)',
      },
      {
        clue: '**Sum of a range**, asked many times',
        topicId: 'prefix-sums',
        cost: 'O(n), then O(1)',
      },
      {
        clue: 'Subarrays that **sum to k**, some numbers **negative**',
        topicId: 'prefix-sums',
        cost: 'O(n)',
      },
      {
        clue: 'For each item, the **next bigger** or smaller one',
        topicId: 'monotonic-stack',
        cost: 'O(n)',
      },
      {
        clue: '**Sorted**, find a value or its **first position**',
        topicId: 'binary-search',
        cost: 'O(log n)',
      },
      {
        clue: 'Sorted but **rotated**, or find a **peak**',
        topicId: 'modified-binary-search',
        cost: 'O(log n)',
      },
      {
        clue: 'The **smallest value that works**, such as a capacity',
        topicId: 'modified-binary-search',
        cost: 'O(n log range)',
      },
      {
        clue: 'The **k largest**, smallest or closest',
        topicId: 'top-k-elements',
        cost: 'O(n log k)',
      },
    ],
  },
  {
    id: 'intervals',
    title: 'Starts and ends',
    rows: [
      {
        clue: '**Merge** or join the ones that **overlap**',
        topicId: 'merge-intervals',
        cost: 'O(n log n)',
      },
      { clue: '**Insert** one into a sorted list', topicId: 'merge-intervals', cost: 'O(n)' },
      {
        clue: 'How many **rooms**, or how many **at once**',
        topicId: 'merge-intervals',
        cost: 'O(n log n)',
      },
      {
        clue: 'Keep the **most**, or remove the fewest, so **none overlap**',
        topicId: 'merge-intervals',
        cost: 'O(n log n)',
      },
    ],
  },
  {
    id: 'strings',
    title: 'Strings',
    rows: [
      {
        clue: '**Longest stretch** with no repeats, or at most k kinds',
        topicId: 'sliding-window',
        cost: 'O(n)',
      },
      {
        clue: '**Same letters**, the same number of times',
        topicId: 'hash-map-lookups',
        cost: 'O(n)',
      },
      { clue: 'The **first letter** that appears once', topicId: 'hash-map-lookups', cost: 'O(n)' },
      { clue: 'Reads the **same both ways**', topicId: 'two-pointers', cost: 'O(n)' },
      { clue: 'The **k most frequent** words', topicId: 'top-k-elements', cost: 'O(n log k)' },
      {
        clue: 'Longest **shared letters in order**, across two words',
        topicId: 'dynamic-programming',
        cost: 'O(n · m)',
      },
    ],
  },
  {
    id: 'lists',
    title: 'Linked lists',
    rows: [
      { clue: 'The **middle**, in one pass', topicId: 'fast-slow-pointers', cost: 'O(n)' },
      {
        clue: 'Does it **loop**, and where does the loop start?',
        topicId: 'fast-slow-pointers',
        cost: 'O(n)',
      },
      {
        clue: '**Reverse** all or part of it, **in place**',
        topicId: 'list-reversal',
        cost: 'O(n)',
      },
      {
        clue: 'Reverse in **groups of k**, or check a **palindrome**',
        topicId: 'list-reversal',
        cost: 'O(n)',
      },
      { clue: '**Merge k sorted** lists', topicId: 'top-k-elements', cost: 'O(n log k)' },
    ],
  },
  {
    id: 'trees',
    title: 'Trees',
    rows: [
      {
        clue: '**Level by level**, or the node **nearest the root**',
        topicId: 'breadth-first-search',
        cost: 'O(n)',
      },
      {
        clue: 'A path from the **root to a leaf** that meets a rule',
        topicId: 'tree-dfs-patterns',
        cost: 'O(n)',
      },
      {
        clue: '**Height**, **balance** or the **longest path**, from each subtree’s answer',
        topicId: 'tree-dfs-patterns',
        cost: 'O(n)',
      },
      {
        clue: 'The **lowest ancestor** two nodes share',
        topicId: 'tree-dfs-patterns',
        cost: 'O(n)',
      },
      {
        clue: 'Find, add or remove, keeping **sorted order**',
        topicId: 'binary-search-tree',
        cost: 'O(log n)',
      },
    ],
  },
  {
    id: 'graphs',
    title: 'Graphs',
    rows: [
      {
        clue: '**Fewest steps**, when every step costs the same',
        topicId: 'breadth-first-search',
        cost: 'O(V + E)',
      },
      {
        clue: '**Cheapest** or quickest route, costs never negative',
        topicId: 'dijkstra',
        cost: 'O((V + E) log V)',
      },
      {
        clue: '**Is there a path?** How many **separate groups**?',
        topicId: 'depth-first-search',
        cost: 'O(V + E)',
      },
      {
        clue: 'Links **arrive one at a time**: are these joined yet? How many groups **now**?',
        topicId: 'union-find',
        cost: 'Nearly O(1) each',
      },
      {
        clue: 'The **extra link** that closes a loop',
        topicId: 'union-find',
        cost: 'Nearly O(E)',
      },
      {
        clue: 'An order where some tasks **must come before** others',
        topicId: 'topological-sort',
        cost: 'O(V + E)',
      },
    ],
  },
  {
    id: 'grids',
    title: 'Grids',
    rows: [
      {
        clue: 'Everything **joined** to a cell, or **how many areas**',
        topicId: 'grid-traversal',
        cost: 'O(r · c)',
      },
      {
        clue: '**Fewest steps** from cell to cell',
        topicId: 'grid-traversal',
        cost: 'O(r · c)',
      },
      {
        clue: 'How long to **spread everywhere**, or how far to the **nearest**',
        topicId: 'grid-traversal',
        cost: 'O(r · c)',
      },
    ],
  },
  {
    id: 'choices',
    title: 'Weighing every choice',
    rows: [
      {
        clue: '**List all** the groups, or all that reach a total',
        topicId: 'backtracking',
        cost: 'O(n · 2ⁿ)',
      },
      {
        clue: '**List all** the orders',
        topicId: 'backtracking',
        cost: 'O(n · n!)',
      },
      {
        clue: '**Fill a board** or a plan without breaking a rule',
        topicId: 'backtracking',
        cost: 'Exponential',
      },
      {
        clue: '**Count the ways** to reach the end or a total',
        topicId: 'dynamic-programming',
        cost: 'O(n)',
      },
      {
        clue: 'The **best total** from a yes or no on each item, under a limit',
        topicId: 'dynamic-programming',
        cost: 'O(n · W)',
      },
      {
        clue: 'The same **smaller question** comes up again and again',
        topicId: 'dynamic-programming',
        cost: 'O(cells)',
      },
    ],
  },
] satisfies CheatSheet;
