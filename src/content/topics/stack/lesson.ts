import type { LessonRecipe } from '../../schema';

/**
 * The Stack lesson (ALGORITHM-CATALOG L5). Trace segments run the real stack and bracket
 * checker, so every operation step shows what the code actually does; the back button is a
 * hand-built scene (viz/scenes/browser-back.ts) with one caption per picture.
 */
export const lesson = {
  topicId: 'stack',
  segments: [
    { kind: 'chapter', chapterId: 'lifo' },
    { kind: 'setup', structure: 'stack', input: { capacity: 4 } },
    {
      kind: 'say',
      caption:
        'A **stack** works like a pile of plates. You add new items to the top, and you also take items from the top. This stack has room for 4 items.',
    },
    { kind: 'trace', operation: 'stack.push', input: { value: '23' } },
    { kind: 'trace', operation: 'stack.push', input: { value: '8' } },
    { kind: 'trace', operation: 'stack.push', input: { value: '42' } },
    {
      kind: 'say',
      caption:
        '42 was added last, so it will be the first to come out. This rule is called **last in, first out**.',
    },

    { kind: 'chapter', chapterId: 'push-pop-peek' },
    {
      kind: 'say',
      caption:
        'A stack has three main operations, and all of them work on the **top** item. Push adds an item. Pop removes the top item. Peek looks at the top item without removing it.',
    },
    { kind: 'trace', operation: 'stack.pop' },
    { kind: 'trace', operation: 'stack.peek' },
    {
      kind: 'say',
      caption:
        'Each operation only touches the top item, so push, pop and peek all take **O(1)** time.',
    },

    { kind: 'chapter', chapterId: 'browser-back' },
    {
      kind: 'scene',
      sceneId: 'browser-back',
      steps: [
        {
          caption:
            'Your web browser uses a stack to remember the pages you have visited. This stack is called the **back stack**.',
        },
        {
          caption:
            'You open the **news** page. The page you just left, **home**, is pushed onto the back stack.',
        },
        {
          caption:
            'You open the **sport** page. The **news** page is pushed onto the stack, on top of home.',
        },
        { caption: 'You open the **scores** page. Now **sport** is on top of the back stack.' },
        {
          caption:
            'You press **Back**. The top page, **sport**, is popped off the stack and shown again.',
        },
        {
          caption:
            'You press Back again, and **news** is popped. The page you left most recently is always the first one that Back returns to.',
        },
      ],
    },

    { kind: 'chapter', chapterId: 'parentheses' },
    { kind: 'setup', structure: 'brackets', input: { expression: '((5+3)+1)(2+9)' } },
    {
      kind: 'say',
      caption:
        'Code editors use a stack to check that brackets match. Every **opening** bracket needs a matching **closing** bracket.',
    },
    { kind: 'trace', operation: 'brackets.check' },
    { kind: 'setup', structure: 'brackets', input: { expression: '(()' } },
    {
      kind: 'say',
      caption: 'Now let’s check **(()**. In this expression, one opening bracket is never closed.',
    },
    { kind: 'trace', operation: 'brackets.check' },

    { kind: 'chapter', chapterId: 'implementations' },
    { kind: 'setup', structure: 'stack', input: { values: ['23', '8', '42'], capacity: 4 } },
    { kind: 'say', caption: 'Inside the computer, a stack is usually built one of two ways.' },
    {
      kind: 'say',
      caption:
        'The first way is **array-backed**. The items sit side by side in one block of memory, and an index marks the top. The code on this page works this way.',
    },
    {
      kind: 'say',
      caption:
        'An array has a fixed size. To make it bigger, you have to copy every item into a new, larger block of memory.',
    },
    {
      kind: 'say',
      caption:
        'The second way is **linked-list-backed**. Each push adds a new node, and that node points to the node below it. The first node of the list, called its head, is the top of the stack.',
    },
    {
      kind: 'say',
      caption:
        'A linked list never fills up, but every item needs extra memory to store its pointer. With either way, push and pop both take **O(1)** time.',
    },

    { kind: 'chapter', chapterId: 'overflow-underflow' },
    {
      kind: 'say',
      caption:
        'A fixed-size stack can run out of room. Any kind of stack can also run out of items.',
    },
    { kind: 'trace', operation: 'stack.push', input: { value: '5' } },
    { kind: 'trace', operation: 'stack.push', input: { value: '9' } },
    { kind: 'trace', operation: 'stack.clear' },
    { kind: 'trace', operation: 'stack.pop' },
    {
      kind: 'say',
      caption:
        'To sum up, a stack lets you push, pop and peek at the top, and each of these takes **O(1)** time. You can try your own stack in the **Sandbox**.',
    },
  ],
} satisfies LessonRecipe;
