import type { LessonRecipe } from '../../schema';

/**
 * The Heap & Priority Queue lesson (ALGORITHM-CATALOG T3). The tree and the array are drawn
 * together throughout, every item in the same state in both, so each swap shows up twice: two
 * nodes trading places along an edge, and two cells passing each other in the array.
 *
 *            2
 *         /     \
 *        4       3
 *       / \     / \
 *      9   7   8   10        array: 2 4 3 9 7 8 10
 */
const HEAP = { values: ['2', '4', '3', '9', '7', '8', '10'] };

// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'heap',
  segments: [
    { kind: 'chapter', chapterId: 'complete-tree' },
    { kind: 'setup', structure: 'heap', input: HEAP },
    {
      kind: 'say',
      caption:
        'A **heap** is a binary tree with two rules. First, it’s **complete**: every level is full, except the last.',
    },
    {
      kind: 'say',
      caption:
        'The last level fills from the **left**, with no gaps. So the tree’s shape depends only on its size.',
    },
    { kind: 'trace', operation: 'heap.order' },

    { kind: 'chapter', chapterId: 'array' },
    {
      kind: 'say',
      caption:
        'A complete tree needs no pointers: where a node’s children are can be **worked out** from its index.',
    },
    { kind: 'trace', operation: 'heap.family', input: { index: 1 } },
    { kind: 'trace', operation: 'heap.family', input: { index: 2 } },

    { kind: 'chapter', chapterId: 'insert' },
    {
      kind: 'say',
      caption:
        'The second rule: in a **min-heap**, every parent is ≤ its children. So the smallest is always at the root.',
    },
    {
      kind: 'say',
      caption:
        'To insert, add at the end (keeping the tree complete), then **sift up** while it beats its parent.',
    },
    { kind: 'trace', operation: 'heap.insert', input: { value: '1' } },
    {
      kind: 'say',
      caption:
        'At most one swap per level, and a complete tree has about log₂ n levels: **O(log n)**.',
    },

    { kind: 'chapter', chapterId: 'extract' },
    {
      kind: 'say',
      caption:
        'Extract takes the root, the smallest. The gap is filled from the end, which then **sifts down**.',
    },
    { kind: 'trace', operation: 'heap.extract' },
    {
      kind: 'say',
      caption:
        'Swapping with the **smaller** child keeps the rule: it becomes the parent of the other. Also **O(log n)**.',
    },

    { kind: 'chapter', chapterId: 'build' },
    { kind: 'setup', structure: 'heap', input: { values: ['9', '4', '7', '1', '8', '2', '5'] } },
    {
      kind: 'say',
      caption:
        'To make a heap from an unsorted array, n inserts would cost O(n log n). There’s a faster way.',
    },
    { kind: 'trace', operation: 'heap.build' },
    {
      kind: 'say',
      caption:
        'Most nodes are near the bottom and sift only a level or two. Added up, that’s **O(n)** in total.',
    },

    { kind: 'chapter', chapterId: 'priority-queue' },
    { kind: 'setup', structure: 'heap', input: HEAP },
    {
      kind: 'say',
      caption:
        'A **priority queue** hands out the most urgent item next, whatever order they came in: a heap does exactly that.',
    },
    {
      kind: 'say',
      caption:
        'Think of an emergency room: lower number, more urgent. **Insert** adds a patient, **extract** calls the next.',
    },
    { kind: 'trace', operation: 'heap.peek' },
    {
      kind: 'say',
      caption:
        'Heaps schedule tasks, merge sorted lists, and drive Dijkstra’s shortest paths and heap sort.',
    },

    { kind: 'chapter', chapterId: 'min-max' },
    {
      kind: 'setup',
      structure: 'heap',
      input: { values: ['10', '8', '9', '4', '7', '3', '2'], kind: 'max' },
    },
    {
      kind: 'say',
      caption:
        'A **max-heap** flips the rule: every parent is ≥ its children, so the **largest** is on top.',
    },
    { kind: 'trace', operation: 'heap.insert', input: { value: '9' } },
    {
      kind: 'say',
      caption:
        'Same code with the comparison flipped. Pick min or max by which end you need to reach fast.',
    },
  ],
};
