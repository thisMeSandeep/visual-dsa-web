import type { LessonRecipe } from '../../schema';

/**
 * The Big O lesson (ALGORITHM-CATALOG F1). The growth chart carries most chapters: n moves,
 * curves arrive one class at a time, and sample loops count their steps until the dot lands on
 * their curve. Best and worst case and amortised cost use a real array instead.
 */
// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'big-o',
  segments: [
    { kind: 'chapter', chapterId: 'why-growth' },
    { kind: 'setup', structure: 'big-o', input: { n: 10, curves: ['linear', 'quadratic'] } },
    {
      kind: 'say',
      caption:
        'How fast is an algorithm? Timing it in seconds is not reliable, because the result depends on the device and on what else it is doing. So instead, we count the **steps** it takes.',
    },
    {
      kind: 'say',
      caption:
        'Then we ask how the number of steps **grows** as the size of the input, called **n**, grows. Here are two different ways to do the same job.',
    },
    {
      kind: 'trace',
      operation: 'big-o.setN',
      input: { n: 50 },
      captions: {
        '0': 'At n = 50, one way takes 50 steps and the other takes 2,500. As n grows, the gap keeps getting wider.',
      },
    },
    {
      kind: 'say',
      caption:
        '**Big O** notation describes this growth. The straight line is O(n), and the curve that rises steeply is O(n²).',
    },

    { kind: 'chapter', chapterId: 'counting-steps' },
    { kind: 'setup', structure: 'big-o', input: { n: 6, curves: ['linear'] } },
    {
      kind: 'say',
      caption:
        'To find how an algorithm grows, count its steps. This loop does one step for each of the n items.',
    },
    { kind: 'trace', operation: 'big-o.loop' },
    {
      kind: 'say',
      caption:
        '6 items take 6 steps. If you double n, the number of steps also doubles. This is called **O(n)**, or linear time.',
    },
    { kind: 'trace', operation: 'big-o.nested' },
    {
      kind: 'say',
      caption:
        'A loop inside another loop does n × n steps, so it is **O(n²)**. When you put one loop inside another, their step counts multiply.',
    },

    { kind: 'chapter', chapterId: 'common-classes' },
    { kind: 'setup', structure: 'big-o', input: { n: 8 } },
    {
      kind: 'say',
      caption:
        'Most algorithms fall into a small number of common groups. Here they are, from fastest to slowest.',
    },
    { kind: 'trace', operation: 'big-o.show', input: { curve: 'constant' } },
    { kind: 'trace', operation: 'big-o.show', input: { curve: 'logarithmic' } },
    { kind: 'trace', operation: 'big-o.show', input: { curve: 'linear' } },
    { kind: 'trace', operation: 'big-o.show', input: { curve: 'linearithmic' } },
    { kind: 'trace', operation: 'big-o.show', input: { curve: 'quadratic' } },
    { kind: 'trace', operation: 'big-o.show', input: { curve: 'exponential' } },
    {
      kind: 'say',
      caption:
        'Where does log n come from? It comes from cutting the problem in half again and again. Watch a loop that halves n each time.',
    },
    { kind: 'trace', operation: 'big-o.halving' },

    { kind: 'chapter', chapterId: 'dropping-constants' },
    {
      kind: 'setup',
      structure: 'big-o',
      input: { n: 10, curves: ['linear', 'scaled-linear'] },
    },
    {
      kind: 'say',
      caption:
        'Is 3n + 5 slower than n? Yes, it is about three times slower. But both are straight lines, so they grow in the **same way**.',
    },
    { kind: 'trace', operation: 'big-o.show', input: { curve: 'scaled-quadratic' } },
    {
      kind: 'trace',
      operation: 'big-o.setN',
      input: { n: 50 },
      captions: { '0': 'Now zoom out to n = 50. The n²/2 curve has already passed 3n + 5.' },
    },
    {
      kind: 'say',
      caption:
        'For large inputs, the shape of the curve matters more than the constant numbers, so Big O ignores constants. 3n + 5 is **O(n)**, and n²/2 is **O(n²)**.',
    },
    {
      kind: 'say',
      caption:
        'Big O also ignores smaller terms. n² + n is just **O(n²)**, because n² becomes much larger than n as n grows.',
    },

    { kind: 'chapter', chapterId: 'best-average-worst' },
    {
      kind: 'setup',
      structure: 'array',
      input: { values: ['42', '8', '23', '17', '5'], capacity: 5 },
    },
    {
      kind: 'say',
      caption:
        'The same algorithm can take a different number of steps on different inputs. Let’s look at linear search as an example.',
    },
    { kind: 'trace', operation: 'array.search', input: { value: '42' } },
    {
      kind: 'say',
      caption:
        'In the **best case**, the value is the first item, so the search takes just 1 step.',
    },
    { kind: 'trace', operation: 'array.search', input: { value: '99' } },
    {
      kind: 'say',
      caption:
        'On **average**, a search checks about half the items. That is n/2 steps, which is still O(n).',
    },
    {
      kind: 'say',
      caption:
        'Big O usually describes the worst case, so it is a promise that the algorithm will never be slower than this. Linear search is **O(n)**.',
    },

    { kind: 'chapter', chapterId: 'space' },
    { kind: 'setup', structure: 'big-o', input: { n: 8, curves: ['constant', 'linear'] } },
    {
      kind: 'say',
      caption:
        '**Space complexity** measures memory in the same way. A loop’s counter uses **O(1)** space, no matter how big n is.',
    },
    {
      kind: 'say',
      caption: 'A copy of the input needs one slot for each item, so it uses **O(n)** space.',
    },
    {
      kind: 'say',
      caption:
        'Algorithms often trade memory for speed. For example, a hash table uses extra memory to make lookups fast.',
    },

    { kind: 'chapter', chapterId: 'amortised' },
    {
      kind: 'setup',
      structure: 'array',
      input: { values: ['1', '2', '3', '4'], capacity: 4 },
    },
    {
      kind: 'say',
      caption:
        'Some operations are usually cheap but sometimes expensive. For example, this array is full, so the next push must make it bigger.',
    },
    { kind: 'trace', operation: 'array.push', input: { value: '5' } },
    { kind: 'trace', operation: 'array.push', input: { value: '6' } },
    {
      kind: 'say',
      caption:
        'If you spread the cost of copying over every push, each push costs **O(1)** on average. This is called **amortised** cost. The Array topic explains it in more detail.',
    },
  ],
};
