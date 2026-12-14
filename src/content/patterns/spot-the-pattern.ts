import type { PracticeSet } from '../schema';

/**
 * Spot the pattern (docs/patterns.md PT-10): a mixed set of short problems, each with four
 * approaches. The explanation names the clue in the wording, and "See in lesson" opens the
 * right topic: a pattern's Spot it chapter, or the algorithm chapter that teaches the idea.
 * Topics alternate so no two problems in a row share an answer. Each new pattern topic adds its
 * own problems here.
 */
export const spotThePattern = {
  id: 'spot-the-pattern',
  title: 'Spot the pattern',
  summary: 'Short interview problems, each with four approaches. Pick the one that fits.',
  questions: [
    {
      id: 'sorted-pair',
      kind: 'multiple-choice',
      prompt: 'Find two numbers in a sorted array that add up to a target, using no extra memory.',
      options: [
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'hash-map', text: 'A hash map of the numbers seen' },
        { id: 'window', text: 'A sliding window' },
        { id: 'prefix', text: 'Prefix sums' },
      ],
      answer: 'two-pointers',
      explanation:
        '“Sorted” and “a pair” are the clues. Too small? Move the left pointer up. Too big? Move the right one down. O(n) time, O(1) space. A hash map works too, but needs O(n) space.',
      topicId: 'two-pointers',
      chapterId: 'spot-it',
    },
    {
      id: 'longest-no-repeat',
      kind: 'multiple-choice',
      prompt: 'Find the length of the longest stretch of a string with no letter repeated.',
      options: [
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'window', text: 'A sliding window' },
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'dp', text: 'Dynamic programming' },
      ],
      answer: 'window',
      explanation:
        '“Longest stretch” with a rule it must keep is a variable window: grow the right edge, and shrink the left while a letter repeats. O(n), against O(n²) for every stretch.',
      topicId: 'sliding-window',
      chapterId: 'spot-it',
    },
    {
      id: 'unsorted-pair',
      kind: 'multiple-choice',
      prompt: 'Find two numbers in an unsorted array that add up to a target.',
      options: [
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'binary-search', text: 'Binary search for each number' },
        { id: 'hash-map', text: 'A hash map of the numbers seen' },
        { id: 'window', text: 'A sliding window' },
      ],
      answer: 'hash-map',
      explanation:
        '“Unsorted” and “have I already seen the number that completes this pair?” point to a hash map: O(n). Two pointers would need the array sorted first, which costs O(n log n).',
      topicId: 'hash-map-lookups',
      chapterId: 'spot-it',
    },
    {
      id: 'fewest-moves',
      kind: 'multiple-choice',
      prompt:
        'On a board of open and blocked squares, find the fewest moves from the start to the exit, one square at a time.',
      options: [
        { id: 'dfs', text: 'Depth-first search' },
        { id: 'dp', text: 'Dynamic programming' },
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'bfs', text: 'Breadth-first search' },
      ],
      answer: 'bfs',
      explanation:
        '“Fewest moves”, where every move costs the same, is breadth-first search. It reaches squares in order of distance, so the first path to the exit is a shortest one. O(V + E). Dijkstra’s works, but adds a heap for nothing.',
      topicId: 'breadth-first-search',
      chapterId: 'shortest-path',
    },
    {
      id: 'next-taller',
      kind: 'multiple-choice',
      prompt: 'For each bar in a row of heights, find the first taller bar to its right.',
      options: [
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'window', text: 'A sliding window' },
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'top-k', text: 'A heap of size k' },
      ],
      answer: 'mono-stack',
      explanation:
        '“For each item, the next taller one” is the clue. Bars wait on a stack until a taller one pops them, so each is pushed and popped once: O(n), against O(n²) for a scan from each bar.',
      topicId: 'monotonic-stack',
      chapterId: 'spot-it',
    },
    {
      id: 'list-loops',
      kind: 'multiple-choice',
      prompt: 'Tell whether a linked list loops back on itself, using O(1) extra memory.',
      options: [
        { id: 'set', text: 'A hash set of the nodes seen' },
        { id: 'reverse', text: 'Reverse the list in place' },
        { id: 'fast-slow', text: 'Fast and slow pointers' },
        { id: 'bfs', text: 'Breadth-first search' },
      ],
      answer: 'fast-slow',
      explanation:
        '“Loops back” in a list, with “O(1) memory”, is the clue. A pointer moving two steps at a time catches one moving one step only if the list has a cycle. A set of seen nodes works too, but costs O(n) space.',
      topicId: 'fast-slow-pointers',
      chapterId: 'spot-it',
    },
    {
      id: 'highest-ten',
      kind: 'multiple-choice',
      prompt: 'From a million scores, keep the 10 highest.',
      options: [
        { id: 'sort', text: 'Sort every score' },
        { id: 'top-k', text: 'A min-heap of size 10' },
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'prefix', text: 'Prefix sums' },
      ],
      answer: 'top-k',
      explanation:
        '“The k highest”, with k far smaller than n, is a min-heap of size k. Its root is the weakest of the best so far: the one each new score must beat. O(n log k), against O(n log n) to sort them all.',
      topicId: 'top-k-elements',
      chapterId: 'spot-it',
    },
    {
      id: 'course-order',
      kind: 'multiple-choice',
      prompt:
        'Each course lists the courses that must be taken before it. Find an order to take them all, or say there isn’t one.',
      options: [
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'dp', text: 'Dynamic programming' },
        { id: 'bfs', text: 'Breadth-first search from the first course' },
        { id: 'topo', text: 'Topological sort' },
      ],
      answer: 'topo',
      explanation:
        '“Must come before” between tasks makes a dependency graph, and an order that respects every edge is a topological sort. If some courses never become free, there’s a cycle and no order. O(V + E).',
      topicId: 'topological-sort',
      chapterId: 'dependencies',
    },
    {
      id: 'range-totals',
      kind: 'multiple-choice',
      prompt:
        'Answer thousands of questions like “what is the total from index i to index j?” on one array that never changes.',
      options: [
        { id: 'window', text: 'A sliding window' },
        { id: 'prefix', text: 'Prefix sums' },
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'hash-map', text: 'A hash map' },
      ],
      answer: 'prefix',
      explanation:
        '“The sum of a range”, asked many times, is the clue. Build running totals once in O(n), and each range is one subtraction: O(1) per question, against O(n) to add each range up.',
      topicId: 'prefix-sums',
      chapterId: 'spot-it',
    },
    {
      id: 'recolour',
      kind: 'multiple-choice',
      prompt:
        'In a pixel picture, clicking a pixel recolours it and every pixel of the same colour joined to it. Find the pixels to change.',
      options: [
        { id: 'fill', text: 'A flood fill from that pixel' },
        { id: 'window', text: 'A sliding window along each row' },
        { id: 'dijkstra', text: 'Dijkstra’s algorithm' },
        { id: 'prefix', text: 'Prefix sums over the rows' },
      ],
      answer: 'fill',
      explanation:
        '“Joined to it” on a grid is the clue. From each pixel, try the four beside it, skip those of another colour or already marked, and carry on. Each pixel is visited once: O(rows × columns).',
      topicId: 'grid-traversal',
      chapterId: 'spot-it',
    },
    {
      id: 'rotated-search',
      kind: 'multiple-choice',
      prompt:
        'A sorted array was rotated, so it starts part-way through: 4 5 6 7 1 2 3. Find a value in O(log n).',
      options: [
        { id: 'sort', text: 'Sort it again, then binary search' },
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'hash-map', text: 'A hash map of the values' },
        { id: 'mod-bs', text: 'A modified binary search' },
      ],
      answer: 'mod-bs',
      explanation:
        '“Sorted, but rotated” and “O(log n)” are the clues. One half around mid is always in order, so check whether the target lies inside it, and throw the other half away. Sorting again costs O(n log n).',
      topicId: 'modified-binary-search',
      chapterId: 'spot-it',
    },
    {
      id: 'islands-bridges',
      kind: 'multiple-choice',
      prompt:
        'Bridges between islands are finished one at a time. Say on which day every island can first reach every other.',
      options: [
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'two-pointers', text: 'Two pointers over the days' },
        { id: 'union-find', text: 'Union-find, until one group is left' },
        { id: 'dp', text: 'Dynamic programming over the days' },
      ],
      answer: 'union-find',
      explanation:
        'Links that arrive over time, and a question about groups, are the clues. Each bridge that joins two groups leaves one fewer. The day the count gets to 1 is the answer.',
      topicId: 'union-find',
      chapterId: 'count-groups',
    },
    {
      id: 'reverse-middle',
      kind: 'multiple-choice',
      prompt:
        'Reverse the nodes of a linked list from position 2 to position 5, in one pass, without copying the list.',
      options: [
        { id: 'copy', text: 'Copy it to an array, reverse, rebuild' },
        { id: 'reverse', text: 'In-place list reversal' },
        { id: 'fast-slow', text: 'Fast and slow pointers' },
        { id: 'stack', text: 'Push the nodes onto a stack' },
      ],
      answer: 'reverse',
      explanation:
        '“Reverse part of a linked list” without extra memory is in-place reversal: three pointers (previous, current, next) re-aim each link as they pass. O(n) time, O(1) space.',
      topicId: 'list-reversal',
      chapterId: 'spot-it',
    },
    {
      id: 'pizza-toppings',
      kind: 'multiple-choice',
      prompt:
        'A pizzeria has 8 toppings, and you can have any of them, or none. Print every pizza it could make.',
      options: [
        { id: 'backtracking', text: 'Backtracking over the toppings' },
        { id: 'top-k', text: 'A heap of the toppings' },
        { id: 'prefix', text: 'Prefix sums over the toppings' },
        { id: 'dp', text: 'Dynamic programming, keeping one number per topping' },
      ],
      answer: 'backtracking',
      explanation:
        '“Print every” with a small input is the clue. Choose a topping, explore the pizzas that have it, then undo. Only adding toppings after the last one stops repeats: 2⁸ = 256 pizzas.',
      topicId: 'backtracking',
      chapterId: 'subsets',
    },
    {
      id: 'stair-ways',
      kind: 'multiple-choice',
      prompt: 'Count the ways to climb a staircase of n steps, taking 1 or 2 steps at a time.',
      options: [
        { id: 'greedy', text: 'Take 2 steps whenever you can' },
        { id: 'window', text: 'A sliding window' },
        { id: 'dp', text: 'Dynamic programming' },
        { id: 'bfs', text: 'Breadth-first search' },
      ],
      answer: 'dp',
      explanation:
        '“Count the ways”, where each answer is built from smaller ones (ways to n = ways to n − 1 + ways to n − 2), is dynamic programming. Plain recursion solves the same steps again and again in exponential time; a table takes O(n).',
      topicId: 'dynamic-programming',
      chapterId: 'stairs',
    },
    {
      id: 'best-five-days',
      kind: 'multiple-choice',
      prompt: 'Find the highest average of any 5 days in a row of daily temperatures.',
      options: [
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'top-k', text: 'A heap of the 5 warmest days' },
        { id: 'window', text: 'A sliding window' },
        { id: 'binary-search', text: 'Binary search' },
      ],
      answer: 'window',
      explanation:
        'A fixed number of days “in a row” is a fixed-size window: add the day that enters, take away the one that leaves. O(n), against O(n·k) to add up every window.',
      topicId: 'sliding-window',
      chapterId: 'spot-it',
    },
    {
      id: 'quickest-route',
      kind: 'multiple-choice',
      prompt:
        'Roads between towns each take a different time to drive. Find the quickest route from one town to every other.',
      options: [
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'bfs', text: 'Breadth-first search' },
        { id: 'dfs', text: 'Depth-first search' },
        { id: 'topo', text: 'Topological sort' },
      ],
      answer: 'dijkstra',
      explanation:
        '“Quickest”, over roads with different, non-negative times, is Dijkstra’s: settle the closest town first. Breadth-first search finds the fewest roads, which isn’t the quickest when times differ. O((V + E) log V).',
      topicId: 'dijkstra',
      chapterId: 'weighted',
    },
    {
      id: 'same-letters',
      kind: 'multiple-choice',
      prompt: 'Check whether two words use exactly the same letters, the same number of times.',
      options: [
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'window', text: 'A sliding window' },
        { id: 'prefix', text: 'Prefix sums' },
        { id: 'hash-map', text: 'A hash map of letter counts' },
      ],
      answer: 'hash-map',
      explanation:
        '“The same number of times” is counting. Count one word’s letters in a map, take away the other’s, and every count should end at 0. O(n).',
      topicId: 'hash-map-lookups',
      chapterId: 'spot-it',
    },
    {
      id: 'count-islands',
      kind: 'multiple-choice',
      prompt:
        'A grid of land and water squares: count the islands, where an island is land squares joined side by side.',
      options: [
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'dfs', text: 'Depth-first search from each new square' },
        { id: 'topo', text: 'Topological sort' },
        { id: 'prefix', text: 'Prefix sums over the grid' },
      ],
      answer: 'dfs',
      explanation:
        '“Count the separate groups” is connected components. Start a depth-first search from each land square not yet visited and mark everything it reaches: each search is one island. O(V + E).',
      topicId: 'depth-first-search',
      chapterId: 'components',
    },
    {
      id: 'tree-balanced',
      kind: 'multiple-choice',
      prompt:
        'Decide whether a binary tree is balanced: at every node, the two sides differ in height by at most 1.',
      options: [
        { id: 'bfs', text: 'Breadth-first search, level by level' },
        { id: 'height-each', text: 'A separate height check at every node' },
        { id: 'tree-dfs', text: 'One depth-first walk that returns heights' },
        { id: 'dp', text: 'Dynamic programming' },
      ],
      answer: 'tree-dfs',
      explanation:
        '“At every node”, about the subtrees below it, is the clue. Each call returns its height, and its parent compares the two sides. One walk, O(n), against up to O(n²) for measuring every subtree afresh.',
      topicId: 'tree-dfs-patterns',
      chapterId: 'spot-it',
    },
    {
      id: 'ship-capacity',
      kind: 'multiple-choice',
      prompt:
        'Packages must ship in order within d days. Find the smallest truck that can carry them in time.',
      options: [
        { id: 'top-k', text: 'A heap of the heaviest packages' },
        { id: 'dp', text: 'Dynamic programming' },
        { id: 'mod-bs', text: 'Binary search on the answer' },
        { id: 'count-up', text: 'Try every size from 1 upward' },
      ],
      answer: 'mod-bs',
      explanation:
        '“The smallest value that works”, where every bigger value works too, is binary search on the answer. Test the middle size and keep the half that holds the boundary. O(n log range), against O(n · range) to try every size.',
      topicId: 'modified-binary-search',
      chapterId: 'spot-it',
    },
    {
      id: 'list-middle',
      kind: 'multiple-choice',
      prompt: 'Find the middle node of a linked list in one pass.',
      options: [
        { id: 'fast-slow', text: 'Fast and slow pointers' },
        { id: 'reverse', text: 'In-place list reversal' },
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'binary-search', text: 'Binary search' },
      ],
      answer: 'fast-slow',
      explanation:
        '“The middle” of a list in one pass: move one pointer two steps for every step of the other, and when the fast one reaches the end, the slow one is halfway. A list can’t be walked from its far end. O(n) time, O(1) space.',
      topicId: 'fast-slow-pointers',
      chapterId: 'spot-it',
    },
    {
      id: 'spare-cable',
      kind: 'multiple-choice',
      prompt:
        'You get a list of the cables in a network, in the order they were laid. Find the first one that joined two machines that were already connected.',
      options: [
        { id: 'union-find', text: 'Union-find, reading the cables in order' },
        { id: 'stack', text: 'A monotonic stack of the cables' },
        { id: 'prefix', text: 'Prefix sums over the cables' },
        { id: 'binary', text: 'Binary search on the machines' },
      ],
      answer: 'union-find',
      explanation:
        '“Already connected” means their ends have the same leader. Join the ends of each cable in turn, and stop at the first whose ends are in one group: it closes a loop. Nearly O(1) a cable.',
      topicId: 'union-find',
      chapterId: 'extra-edge',
    },
    {
      id: 'busy-stretches',
      kind: 'multiple-choice',
      prompt:
        'A lifeguard rota lists shifts, each with a start and an end time. List the stretches of the day when at least one lifeguard is on duty.',
      options: [
        { id: 'window', text: 'A sliding window over the shifts' },
        { id: 'intervals', text: 'Sort by start, then merge overlaps' },
        { id: 'top-k', text: 'A heap of the longest shifts' },
        { id: 'prefix', text: 'Prefix sums' },
      ],
      answer: 'intervals',
      explanation:
        '“A start and an end” on every item is the clue. Sorted by start, shifts that overlap sit side by side, so one pass joins them into stretches. O(n log n).',
      topicId: 'merge-intervals',
      chapterId: 'spot-it',
    },
    {
      id: 'common-words',
      kind: 'multiple-choice',
      prompt: 'Find the 3 words that appear most often in a long text.',
      options: [
        { id: 'window', text: 'A sliding window' },
        { id: 'top-k', text: 'Count with a map, then a heap of size 3' },
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'prefix', text: 'Prefix sums' },
      ],
      answer: 'top-k',
      explanation:
        '“The k most frequent” is two patterns in turn: count each word in a hash map, then keep the k biggest counts in a min-heap. O(n log k).',
      topicId: 'top-k-elements',
      chapterId: 'spot-it',
    },
    {
      id: 'drop-repeats',
      kind: 'multiple-choice',
      prompt:
        'Remove the repeated values from a sorted array in place, and say how many different values are left.',
      options: [
        { id: 'set', text: 'A hash set of the values seen' },
        { id: 'binary-search', text: 'Binary search for each value' },
        { id: 'window', text: 'A sliding window' },
        { id: 'two-pointers', text: 'Two pointers: one reads, one writes' },
      ],
      answer: 'two-pointers',
      explanation:
        '“In place” on a “sorted” array is the clue: repeats sit side by side. One pointer reads every value; the other marks where the next new one goes. O(n) time, O(1) space.',
      topicId: 'two-pointers',
      chapterId: 'spot-it',
    },
    {
      id: 'first-position',
      kind: 'multiple-choice',
      prompt: 'In a sorted array with repeats, find the first position of a value.',
      options: [
        { id: 'binary-search', text: 'Binary search' },
        { id: 'scan', text: 'Scan from the start' },
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'hash-map', text: 'A hash map of positions' },
      ],
      answer: 'binary-search',
      explanation:
        '“Sorted” and “find a position” point to binary search. When mid matches, don’t stop: keep searching the left half for an earlier one. O(log n), against O(n) for a scan.',
      topicId: 'binary-search',
      chapterId: 'variants',
    },
    {
      id: 'largest-rectangle',
      kind: 'multiple-choice',
      prompt: 'Find the largest rectangle that fits under a bar chart.',
      options: [
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'window', text: 'A sliding window' },
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'dp', text: 'Dynamic programming' },
      ],
      answer: 'mono-stack',
      explanation:
        'Each bar’s rectangle stretches until a shorter bar on either side: “the next smaller one”. A stack kept in rising order finds it for every bar in one pass. O(n), against O(n²) for spreading out from each bar.',
      topicId: 'monotonic-stack',
      chapterId: 'spot-it',
    },
    {
      id: 'exam-timetable',
      kind: 'multiple-choice',
      prompt:
        'Put 9 exams into 4 time slots so that no student has two at once. Find any timetable that works, or say there is none.',
      options: [
        { id: 'sort', text: 'Sort the exams, then merge overlaps' },
        { id: 'bfs', text: 'Breadth-first search for the fewest steps' },
        { id: 'backtracking', text: 'Backtracking, checking each exam as it’s placed' },
        { id: 'binary', text: 'Binary search on the number of exams' },
      ],
      answer: 'backtracking',
      explanation:
        'A plan to fill in, with a rule to keep, is the clue. Put an exam in a slot where it clashes with nothing, go on to the next exam, and undo when one has no slot left.',
      topicId: 'backtracking',
      chapterId: 'n-queens',
    },
    {
      id: 'sum-to-k',
      kind: 'multiple-choice',
      prompt: 'Count the subarrays whose numbers add up to k. Some numbers are negative.',
      options: [
        { id: 'prefix', text: 'Prefix sums with a hash map' },
        { id: 'window', text: 'A sliding window' },
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'top-k', text: 'A heap of size k' },
      ],
      answer: 'prefix',
      explanation:
        '“Subarrays that sum to k” with “negative” numbers rules out a window, which needs sums that only grow. Keep a running total and a map of totals seen: each earlier total of (total − k) starts one such subarray. O(n).',
      topicId: 'prefix-sums',
      chapterId: 'spot-it',
    },
    {
      id: 'palindrome-list',
      kind: 'multiple-choice',
      prompt:
        'Tell whether a linked list reads the same forwards and backwards, using O(1) extra memory.',
      options: [
        { id: 'copy', text: 'Copy it to an array and compare' },
        { id: 'hash-map', text: 'A hash map of value counts' },
        { id: 'bfs', text: 'Breadth-first search' },
        { id: 'reverse', text: 'Find the middle, reverse the second half' },
      ],
      answer: 'reverse',
      explanation:
        '“Reads the same both ways” on a list, in “O(1) memory”: find the middle with fast and slow pointers, reverse the second half in place, then compare the halves node by node. O(n). Copying works, but costs O(n) space.',
      topicId: 'list-reversal',
      chapterId: 'spot-it',
    },
    {
      id: 'tree-levels',
      kind: 'multiple-choice',
      prompt: 'List a tree’s values level by level: the root, then its children, then theirs.',
      options: [
        { id: 'dfs', text: 'Depth-first search' },
        { id: 'bfs', text: 'Breadth-first search' },
        { id: 'topo', text: 'Topological sort' },
        { id: 'top-k', text: 'A heap' },
      ],
      answer: 'bfs',
      explanation:
        '“Level by level” is breadth-first search: its queue hands out nodes in order of depth. Depth-first search would finish one branch before starting the next. O(n).',
      topicId: 'breadth-first-search',
      chapterId: 'levels',
    },
    {
      id: 'circular-steps',
      kind: 'multiple-choice',
      prompt:
        'A build has steps that wait on other steps. Decide whether the build can ever finish, or some steps wait on each other in a circle.',
      options: [
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'top-k', text: 'A heap of the slowest steps' },
        { id: 'topo', text: 'Topological sort' },
        { id: 'window', text: 'A sliding window' },
      ],
      answer: 'topo',
      explanation:
        '“Waits on” between steps makes a directed graph, and “can it finish?” asks whether that graph has a cycle. A topological sort takes steps with nothing left to wait for; if some are never freed, they wait in a circle. O(V + E).',
      topicId: 'topological-sort',
      chapterId: 'cycle',
    },
    {
      id: 'charging-points',
      kind: 'multiple-choice',
      prompt:
        'Electric cars have booked times to arrive and leave. Find the fewest charging points, so that every car can plug in as it arrives.',
      options: [
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'dp', text: 'Dynamic programming' },
        { id: 'sweep', text: 'Sweep the starts and ends, counting' },
        { id: 'stack', text: 'A monotonic stack' },
      ],
      answer: 'sweep',
      explanation:
        '“The fewest so nobody waits” means the most in use at once. Add one at each arrival, take one away at each departure, and keep the highest count. O(n log n).',
      topicId: 'merge-intervals',
      chapterId: 'spot-it',
    },
    {
      id: 'forest-fire',
      kind: 'multiple-choice',
      prompt:
        'On a map of squares, fires start in several places at once. Each minute, every fire spreads to the squares beside it. How long until the whole map is alight?',
      options: [
        { id: 'each', text: 'A depth-first search from each fire' },
        { id: 'multi', text: 'One breadth-first search from all the fires' },
        { id: 'intervals', text: 'Sort the fires, then merge overlaps' },
        { id: 'dp', text: 'Dynamic programming' },
      ],
      answer: 'multi',
      explanation:
        '“Spreads each minute” from “several places at once” is the clue. Put every fire in the queue at minute 0, and each round of the search is one minute. O(rows × columns), however many fires there are.',
      topicId: 'grid-traversal',
      chapterId: 'spreading',
    },
    {
      id: 'find-peak',
      kind: 'multiple-choice',
      prompt:
        'Find any value bigger than both its neighbours, in fewer steps than checking every value.',
      options: [
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'window', text: 'A sliding window of three' },
        { id: 'top-k', text: 'A heap of size 1' },
        { id: 'mod-bs', text: 'A modified binary search' },
      ],
      answer: 'mod-bs',
      explanation:
        '“Fewer steps than checking every value” on an unsorted array can still be binary search. If mid’s right neighbour is bigger, a peak lies to the right; if not, one lies at mid or to its left. O(log n).',
      topicId: 'modified-binary-search',
      chapterId: 'spot-it',
    },
    {
      id: 'fill-the-bag',
      kind: 'multiple-choice',
      prompt:
        'Items each have a weight and a value. Choose items to get the most value into a bag that holds at most W.',
      options: [
        { id: 'greedy', text: 'Take the best value for its weight first' },
        { id: 'dp', text: 'Dynamic programming' },
        { id: 'top-k', text: 'A heap of the most valuable items' },
        { id: 'window', text: 'A sliding window' },
      ],
      answer: 'dp',
      explanation:
        '“The best total”, built from a yes or no for each item, under a limit, is 0/1 knapsack: a table of the best value for each item and capacity. Taking the best value for its weight first can miss the answer. O(n · W).',
      topicId: 'dynamic-programming',
      chapterId: 'knapsack',
    },
    {
      id: 'root-to-leaf-sum',
      kind: 'multiple-choice',
      prompt:
        'In a tree of numbers, decide whether any path from the root down to a leaf adds up to a target.',
      options: [
        { id: 'tree-dfs', text: 'Depth-first search, passing down what’s left' },
        { id: 'prefix', text: 'Prefix sums' },
        { id: 'bfs', text: 'Breadth-first search, adding up each level' },
        { id: 'two-pointers', text: 'Two pointers from both ends' },
      ],
      answer: 'tree-dfs',
      explanation:
        '“From the root down to a leaf” is the clue: follow one branch to its end before the next. Each call is given what its path still needs, and a leaf checks for an exact match. O(n).',
      topicId: 'tree-dfs-patterns',
      chapterId: 'spot-it',
    },
    {
      id: 'merge-accounts',
      kind: 'multiple-choice',
      prompt:
        'Two customer accounts that share an email address belong to one person, and so do chains of them. Group the accounts by person.',
      options: [
        { id: 'sort', text: 'Sort the accounts by name' },
        { id: 'window', text: 'A sliding window over the emails' },
        { id: 'union-find', text: 'Union-find, joining accounts that share an email' },
        { id: 'top-k', text: 'A heap of the most used emails' },
      ],
      answer: 'union-find',
      explanation:
        '“And so do chains of them” is the clue: if A matches B and B matches C, all three are one group. Join accounts as you meet a shared email, then collect them by leader.',
      topicId: 'union-find',
      chapterId: 'spot-it',
    },
    {
      id: 'merge-lists',
      kind: 'multiple-choice',
      prompt: 'Merge k sorted lists into one sorted list.',
      options: [
        { id: 'top-k', text: 'A min-heap of each list’s front item' },
        { id: 'sort', text: 'Join them, then sort' },
        { id: 'two-pointers', text: 'Two pointers' },
        { id: 'prefix', text: 'Prefix sums' },
      ],
      answer: 'top-k',
      explanation:
        '“Merge k sorted” is the clue. Keep each list’s front item in a min-heap, take the root, then push the next item from its list. O(n log k), against O(n log n) to join and sort. Two pointers only merge two lists.',
      topicId: 'top-k-elements',
      chapterId: 'spot-it',
    },
    {
      id: 'signal-spread',
      kind: 'multiple-choice',
      prompt:
        'A signal starts at one computer and travels along cables that each take a different time. How long until every computer has it?',
      options: [
        { id: 'bfs', text: 'Breadth-first search' },
        { id: 'topo', text: 'Topological sort' },
        { id: 'dijkstra', text: 'Dijkstra’s, then the largest time' },
        { id: 'dfs', text: 'Depth-first search' },
      ],
      answer: 'dijkstra',
      explanation:
        'Cables with “different times” need Dijkstra’s for the quickest time to each computer, and “until every computer has it” is the largest of those times. Breadth-first search counts cables, not time. O((V + E) log V).',
      topicId: 'dijkstra',
      chapterId: 'weighted',
    },
    {
      id: 'shortest-run',
      kind: 'multiple-choice',
      prompt:
        'All the numbers are positive. Find the shortest run of neighbours whose sum is at least a target.',
      options: [
        { id: 'binary-search', text: 'Binary search' },
        { id: 'mono-stack', text: 'A monotonic stack' },
        { id: 'top-k', text: 'A heap of the biggest numbers' },
        { id: 'window', text: 'A sliding window' },
      ],
      answer: 'window',
      explanation:
        '“Shortest run” with “at least”, and only positive numbers, is a variable window: grow it until the sum reaches the target, then shrink it from the left while it still does. O(n).',
      topicId: 'sliding-window',
      chapterId: 'spot-it',
    },
    {
      id: 'exact-change',
      kind: 'multiple-choice',
      prompt:
        'You have 12 gift cards of different values. List every set of cards that adds up to exactly £50.',
      options: [
        { id: 'pointers', text: 'Two pointers from both ends' },
        { id: 'window', text: 'A sliding window over the sorted cards' },
        { id: 'map', text: 'A hash map of the values seen' },
        { id: 'backtracking', text: 'Backtracking, stopping when a card is too big' },
      ],
      answer: 'backtracking',
      explanation:
        '“Every set” is the clue, and a set can have any number of cards. Two pointers and a hash map find pairs, and a window only finds cards next to each other. Sort the cards so you can stop early.',
      topicId: 'backtracking',
      chapterId: 'target-sum',
    },
    {
      id: 'shared-manager',
      kind: 'multiple-choice',
      prompt:
        'A company chart is a tree, with the head at the top. Find the lowest manager who is above both of two people.',
      options: [
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'topo', text: 'Topological sort' },
        { id: 'top-k', text: 'A heap of the managers' },
        { id: 'tree-dfs', text: 'Depth-first search, returning who was found below' },
      ],
      answer: 'tree-dfs',
      explanation:
        '“The lowest one above both” is the lowest common ancestor. Each call returns the person it found below it, or nothing. The first node to hear back from two sides is the answer. O(n).',
      topicId: 'tree-dfs-patterns',
      chapterId: 'spot-it',
    },
    {
      id: 'most-films',
      kind: 'multiple-choice',
      prompt:
        'A festival shows films at set times, and many of them clash. Find the most films you could watch from beginning to end.',
      options: [
        { id: 'by-end', text: 'Sort by end time, keep each film that fits' },
        { id: 'by-length', text: 'Sort by length, shortest first' },
        { id: 'window', text: 'A sliding window over the start times' },
        { id: 'topo', text: 'Topological sort' },
      ],
      answer: 'by-end',
      explanation:
        '“The most that don’t clash” is the clue. The film that ends first leaves the most time for the rest, so keep it and repeat. Going by length can pick a short film that blocks two others.',
      topicId: 'merge-intervals',
      chapterId: 'spot-it',
    },
    {
      id: 'largest-lake',
      kind: 'multiple-choice',
      prompt:
        'A satellite photo is split into squares of land and water. Find how many squares the largest lake covers.',
      options: [
        { id: 'rectangle', text: 'A monotonic stack over each row' },
        { id: 'top-k', text: 'A heap of the water squares' },
        { id: 'fills', text: 'A flood fill from each unseen water square' },
        { id: 'binary', text: 'Binary search on the size' },
      ],
      answer: 'fills',
      explanation:
        'A lake is an area of squares “joined side by side”, whatever its shape. Fill each one once, count its squares, and keep the biggest count. O(rows × columns). A stack only finds rectangles.',
      topicId: 'grid-traversal',
      chapterId: 'islands',
    },
    {
      id: 'insert-position',
      kind: 'multiple-choice',
      prompt: 'Find where a new value should go in a sorted array so the array stays sorted.',
      options: [
        { id: 'two-pointers', text: 'Two pointers from both ends' },
        { id: 'binary-search', text: 'Binary search' },
        { id: 'hash-map', text: 'A hash map of the values' },
        { id: 'window', text: 'A sliding window' },
      ],
      answer: 'binary-search',
      explanation:
        '“Sorted” and “where would it go?” point to binary search. When the value isn’t there, low ends on the first item bigger than it: that’s the place. O(log n).',
      topicId: 'binary-search',
      chapterId: 'not-found',
    },
    {
      id: 'friend-chain',
      kind: 'multiple-choice',
      prompt:
        'In a network of friendships, decide whether two people are linked through any chain of friends.',
      options: [
        { id: 'dfs', text: 'Depth-first search from one of them' },
        { id: 'dijkstra', text: 'Dijkstra’s shortest path' },
        { id: 'topo', text: 'Topological sort' },
        { id: 'binary-search', text: 'Binary search' },
      ],
      answer: 'dfs',
      explanation:
        '“Linked through any chain” only asks whether a path exists, not how short it is. A depth-first search from one person either reaches the other or runs out of people. O(V + E).',
      topicId: 'depth-first-search',
      chapterId: 'components',
    },
    {
      id: 'shared-letters',
      kind: 'multiple-choice',
      prompt:
        'Find the longest set of letters that appears in both of two words in the same order, though not necessarily side by side.',
      options: [
        { id: 'window', text: 'A sliding window' },
        { id: 'two-pointers', text: 'Two pointers' },
        { id: 'hash-map', text: 'A hash map of letter counts' },
        { id: 'dp', text: 'Dynamic programming' },
      ],
      answer: 'dp',
      explanation:
        '“Longest”, across two words, “in order but not side by side” is the longest common subsequence: a table where each cell builds on the cells beside it. O(n · m). A window only finds letters side by side.',
      topicId: 'dynamic-programming',
      chapterId: 'lcs',
    },
  ],
} satisfies PracticeSet;
