import type { LessonRecipe } from '../../schema';

/**
 * The Queue lesson (ALGORITHM-CATALOG L6). Every chapter runs the real queue: the printer
 * example uses job names with captions written for it, and the plain-array and circular-buffer
 * chapters run the same operations so the difference shows.
 */
// Typed rather than `satisfies`: with several caption overrides, inference would widen them.
export const lesson: LessonRecipe = {
  topicId: 'queue',
  segments: [
    { kind: 'chapter', chapterId: 'fifo' },
    { kind: 'setup', structure: 'queue', input: { capacity: 6 } },
    {
      kind: 'say',
      caption:
        'A **queue** works like a line of people waiting. New items join at the **rear**, and items leave from the **front**. This queue has 6 slots.',
    },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '23' } },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '8' } },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '42' } },
    {
      kind: 'say',
      caption:
        '23 joined first, so it will be the first to leave. This rule is called **first in, first out**.',
    },

    { kind: 'chapter', chapterId: 'operations' },
    {
      kind: 'say',
      caption:
        'A queue has three main operations. **Enqueue** adds an item at the rear. **Dequeue** removes the item at the front. **Front** looks at the front item without removing it.',
    },
    { kind: 'trace', operation: 'queue.dequeue' },
    { kind: 'trace', operation: 'queue.front' },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '17' } },
    {
      kind: 'say',
      caption:
        'Each operation only works at one end of the queue, so enqueue, dequeue and front all take **O(1)** time.',
    },

    { kind: 'chapter', chapterId: 'printer' },
    { kind: 'setup', structure: 'queue', input: { capacity: 4 } },
    {
      kind: 'say',
      caption:
        'A printer handles jobs in the order they were sent. The jobs that are waiting to print form a queue.',
    },
    {
      kind: 'trace',
      operation: 'queue.enqueue',
      input: { value: 'Ana' },
      captions: { '1': '**Ana** sends a page. Her job joins the queue.' },
    },
    {
      kind: 'trace',
      operation: 'queue.enqueue',
      input: { value: 'Ben' },
      captions: { '1': '**Ben** sends a page next. His job waits behind Ana’s.' },
    },
    {
      kind: 'trace',
      operation: 'queue.enqueue',
      input: { value: 'Mia' },
      captions: { '1': 'Then **Mia** sends a page. Now three jobs are waiting.' },
    },
    {
      kind: 'trace',
      operation: 'queue.dequeue',
      captions: {
        '1': 'The printer is now free. It takes the job at the front of the queue, which is **Ana**’s.',
        '2': '**Ana**’s page prints. **Ben** is next in line.',
      },
    },
    {
      kind: 'trace',
      operation: 'queue.dequeue',
      captions: {
        '2': '**Ben**’s page prints next. The job that was sent first is printed first, which is fair to everyone.',
      },
    },

    { kind: 'chapter', chapterId: 'naive-array' },
    { kind: 'setup', structure: 'queue', input: { capacity: 5, mode: 'naive' } },
    {
      kind: 'say',
      caption:
        'The simplest way to build a queue is with a plain array. Each time an item leaves, the **front** moves one slot forward.',
    },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '1' } },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '2' } },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '3' } },
    { kind: 'trace', operation: 'queue.dequeue' },
    { kind: 'trace', operation: 'queue.dequeue' },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '4' } },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '5' } },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '6' } },
    {
      kind: 'say',
      caption:
        'Slots 0 and 1 are now empty, but this queue can never use them again. A queue built on a plain array **wastes** space like this.',
    },

    { kind: 'chapter', chapterId: 'circular-buffer' },
    { kind: 'setup', structure: 'queue', input: { capacity: 5, head: 2, values: ['3', '4', '5'] } },
    {
      kind: 'say',
      caption:
        'A **circular buffer** fixes this problem. It treats the array as a ring, so when the rear reaches the last slot, it goes back round to slot 0.',
    },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '6' } },
    { kind: 'trace', operation: 'queue.enqueue', input: { value: '7' } },
    {
      kind: 'say',
      caption:
        'Now the front is at slot 2 and the rear is at slot 1. Every slot is in use, and no items had to move.',
    },
    { kind: 'trace', operation: 'queue.dequeue' },
    {
      kind: 'say',
      caption:
        'To find the next free slot, the queue works out (head + size) mod capacity. The mod gives the remainder after dividing.',
    },
    {
      kind: 'say',
      caption:
        'Because of the remainder, the index goes back to 0 after the last slot. This one calculation is what makes the ring work.',
    },

    { kind: 'chapter', chapterId: 'bfs-preview' },
    { kind: 'setup', structure: 'queue', input: { capacity: 6, values: ['A'] } },
    {
      kind: 'say',
      caption:
        'Queues are used in **breadth-first search**. This algorithm explores a graph one level at a time. Here it starts at A.',
    },
    {
      kind: 'trace',
      operation: 'queue.dequeue',
      captions: { '2': 'Visit **A**, the front of the queue.' },
    },
    {
      kind: 'trace',
      operation: 'queue.enqueue',
      input: { value: 'B' },
      captions: { '1': 'A’s neighbour **B** joins the queue to be visited later.' },
    },
    {
      kind: 'trace',
      operation: 'queue.enqueue',
      input: { value: 'C' },
      captions: { '1': 'A’s other neighbour, **C**, also joins the queue.' },
    },
    {
      kind: 'say',
      caption:
        'The search keeps repeating the same steps. It visits the vertex at the front, then adds that vertex’s neighbours to the queue. You will see the full algorithm in the graph topics.',
    },
  ],
};
