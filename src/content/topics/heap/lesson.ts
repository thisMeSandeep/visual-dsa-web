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
        'A **heap** is a binary tree that follows two rules. The first rule is that the tree is **complete**. This means every level is full, except possibly the last one.',
    },
    {
      kind: 'say',
      caption:
        'The last level is filled from the **left**, with no gaps. Because of this, the shape of the tree depends only on how many nodes it has.',
    },
    { kind: 'trace', operation: 'heap.order' },

    { kind: 'chapter', chapterId: 'array' },
    {
      kind: 'say',
      caption:
        'A complete tree does not need pointers. The position of a node’s children can be **worked out** from the node’s index.',
    },
    { kind: 'trace', operation: 'heap.family', input: { index: 1 } },
    { kind: 'trace', operation: 'heap.family', input: { index: 2 } },

    { kind: 'chapter', chapterId: 'insert' },
    {
      kind: 'say',
      caption:
        'The second rule is about order. In a **min-heap**, every parent is smaller than or equal to its children. This means the smallest value is always at the root.',
    },
    {
      kind: 'say',
      caption:
        'To insert a value, add it at the end, which keeps the tree complete. Then **sift up**. This means you keep swapping the new value with its parent while it is smaller than its parent.',
    },
    { kind: 'trace', operation: 'heap.insert', input: { value: '1' } },
    {
      kind: 'say',
      caption:
        'There is at most one swap per level, and a complete tree has about log₂ n levels. So inserting takes **O(log n)** time.',
    },

    { kind: 'chapter', chapterId: 'extract' },
    {
      kind: 'say',
      caption:
        'Extract removes the root, which is the smallest value. The last item in the heap moves into the root’s place, and then it **sifts down** to where it belongs.',
    },
    { kind: 'trace', operation: 'heap.extract' },
    {
      kind: 'say',
      caption:
        'When sifting down, always swap with the **smaller** child. That child becomes the parent of the other child, so the rule still holds. Extracting also takes **O(log n)** time.',
    },

    { kind: 'chapter', chapterId: 'build' },
    { kind: 'setup', structure: 'heap', input: { values: ['9', '4', '7', '1', '8', '2', '5'] } },
    {
      kind: 'say',
      caption:
        'To build a heap from an unsorted array, you could insert the n items one at a time, but that costs O(n log n) time. There is a faster way.',
    },
    { kind: 'trace', operation: 'heap.build' },
    {
      kind: 'say',
      caption:
        'Most nodes are near the bottom of the tree, so they only sift down one or two levels. When you add up all the work, building the heap takes only **O(n)** time.',
    },

    { kind: 'chapter', chapterId: 'priority-queue' },
    { kind: 'setup', structure: 'heap', input: HEAP },
    {
      kind: 'say',
      caption:
        'A **priority queue** always gives you the most urgent item next, no matter what order the items arrived in. A heap is a natural way to build one.',
    },
    {
      kind: 'say',
      caption:
        'Think of a hospital emergency room, where a lower number means a more urgent patient. **Insert** adds a new patient, and **extract** calls the most urgent patient next.',
    },
    { kind: 'trace', operation: 'heap.peek' },
    {
      kind: 'say',
      caption:
        'Heaps are used to schedule tasks and to merge sorted lists. They are also used in Dijkstra’s shortest path algorithm and in heap sort.',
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
        'A **max-heap** reverses the rule. Every parent is greater than or equal to its children, so the **largest** value is at the top.',
    },
    { kind: 'trace', operation: 'heap.insert', input: { value: '9' } },
    {
      kind: 'say',
      caption:
        'The code is the same, except that the comparison is reversed. Choose a min-heap when you need the smallest value quickly, and a max-heap when you need the largest.',
    },
  ],
};
