import type { LessonRecipe } from '../../schema';

/**
 * The Monotonic Stack lesson (docs/patterns.md PT-5), in the pattern shape (§2.1): the clues,
 * why the stack stays in order, next greater element, days until warmer, the largest rectangle
 * in a histogram, then the template and its pitfalls. The stack is a row under the array, and
 * answers fill a second row as they're found.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'monotonic-stack',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'monotonic-stack',
      input: { values: ['2', '7', '3', '5', '4', '6', '8'] },
    },
    {
      kind: 'say',
      caption:
        'Some questions ask, for every item, about the **next bigger** or smaller one: the next warmer day, the next higher price, the nearest taller bar.',
    },
    {
      kind: 'say',
      caption:
        'The slow way looks ahead from every item until it finds one. That can be n − 1 checks each, **O(n²)** in total.',
    },
    {
      kind: 'say',
      caption:
        'A **monotonic stack** does it in one pass, **O(n)**. Items wait on a stack until the item that answers them arrives.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “next greater”, “next smaller”, “how many days until”, “nearest taller”, or the area under bars.',
    },

    { kind: 'chapter', chapterId: 'in-order' },
    { kind: 'setup', structure: 'monotonic-stack', input: { values: ['5', '3', '1', '4'] } },
    {
      kind: 'say',
      caption:
        'The stack is kept **in order**: each number on it is smaller than the one below. So the top is always the smallest number still waiting.',
    },
    { kind: 'trace', operation: 'monotonic-stack.nextGreater' },
    {
      kind: 'say',
      caption:
        'When a bigger number arrives, every smaller one on top has found its answer, so it leaves the stack. The bigger ones below keep waiting.',
    },
    {
      kind: 'say',
      caption:
        'Each index is pushed once and popped at most once. So the whole scan is **O(n)**, even with a loop inside the loop.',
    },

    { kind: 'chapter', chapterId: 'next-greater' },
    {
      kind: 'setup',
      structure: 'monotonic-stack',
      input: { values: ['2', '7', '3', '5', '4', '6', '8'] },
    },
    {
      kind: 'say',
      caption:
        'A longer list. Watch the answers row fill in out of order: an answer appears only when its bigger number arrives.',
    },
    { kind: 'trace', operation: 'monotonic-stack.nextGreater' },
    {
      kind: 'say',
      caption:
        'Numbers still on the stack at the end never saw anything bigger after them, so their answer is **–**.',
    },

    { kind: 'chapter', chapterId: 'warmer' },
    {
      kind: 'setup',
      structure: 'monotonic-stack',
      input: { values: ['73', '74', '75', '71', '69', '72', '76', '73'] },
    },
    {
      kind: 'say',
      caption:
        'Daily temperatures: how many days until a warmer one? It’s the same scan, but the answer is a distance in days.',
    },
    { kind: 'trace', operation: 'monotonic-stack.warmer' },
    {
      kind: 'say',
      caption:
        'This is why the stack holds **indices**, not just values: the index tells you how long each day has waited.',
    },

    { kind: 'chapter', chapterId: 'rectangle' },
    {
      kind: 'setup',
      structure: 'monotonic-stack',
      input: { values: ['2', '1', '5', '6', '2', '3'] },
    },
    {
      kind: 'say',
      caption:
        'Now each number is a bar’s height. What’s the largest rectangle that fits under the bars? Trying every pair of ends is O(n²).',
    },
    { kind: 'trace', operation: 'monotonic-stack.largestRectangle' },
    {
      kind: 'say',
      caption:
        'A bar’s rectangle widens while the bars to its right are at least as tall. The first lower bar ends it, so that’s when it’s measured.',
    },
    {
      kind: 'say',
      caption:
        'The bar under it on the stack is the first lower bar to its left. So the stack gives both ends of the rectangle at once.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: for each item, **pop** while the top is answered by the new item, recording each answer. Then **push** the new item.',
    },
    {
      kind: 'say',
      caption:
        'Pick the order from the question. For the next **greater** item, keep the stack getting smaller toward the top. For the next **smaller**, the opposite.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: store **indices** when you need distances or widths. Decide whether an equal value pops. And deal with what’s left on the stack at the end.',
    },
    {
      kind: 'say',
      caption:
        'For the histogram, a height of 0 past the end empties the stack. Without it, the bars still waiting are never measured.',
    },
    { kind: 'say', caption: 'Try your own numbers in the **Sandbox**.' },
  ],
};
