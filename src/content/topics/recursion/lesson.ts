import type { LessonRecipe } from '../../schema';

/**
 * The Recursion lesson (ALGORITHM-CATALOG F2), on the call-stack renderer: frames pile up and
 * come off, and Fibonacci's call tree shows its repeated work.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'recursion',
  segments: [
    { kind: 'chapter', chapterId: 'base-case' },
    { kind: 'setup', structure: 'recursion' },
    {
      kind: 'say',
      caption:
        'A **recursive** function solves a problem by calling itself on a smaller version of it.',
    },
    {
      kind: 'say',
      caption:
        'A recursive function needs two parts. The **base case** is small enough to answer directly. The **recursive case** calls the function again on a smaller problem.',
    },
    { kind: 'trace', operation: 'recursion.factorial', input: { n: 1 } },
    {
      kind: 'say',
      caption:
        'For factorial, fact(1) is the base case. It simply returns 1 and makes no more calls. Any bigger n uses the recursive case.',
    },

    { kind: 'chapter', chapterId: 'call-stack' },
    {
      kind: 'say',
      caption:
        'Each call gets its own **frame** on the **call stack**. The frame stores that call’s own n and what the call is waiting for.',
    },
    { kind: 'trace', operation: 'recursion.factorial', input: { n: 3 } },
    {
      kind: 'say',
      caption:
        'The frames piled up as the calls went down, and they came off in reverse order on the way back. This is last in, first out, just like a stack.',
    },

    { kind: 'chapter', chapterId: 'factorial' },
    {
      kind: 'say',
      caption:
        'The rule is fact(n) = n × fact(n − 1), and fact(1) = 1. Watch how fact(5) is worked out.',
    },
    { kind: 'trace', operation: 'recursion.factorial', input: { n: 5 } },
    {
      kind: 'say',
      caption:
        'This makes n calls, with at most n frames on the stack at once. So it takes **O(n)** time and **O(n)** stack space.',
    },

    { kind: 'chapter', chapterId: 'fibonacci' },
    {
      kind: 'say',
      caption:
        'The Fibonacci rule is fib(n) = fib(n − 1) + fib(n − 2), with fib(0) = 0 and fib(1) = 1. Each call makes two more calls.',
    },
    { kind: 'trace', operation: 'recursion.fib', input: { n: 5 } },
    {
      kind: 'say',
      caption:
        'Look at the tree of calls. fib(2) was worked out 3 times, and fib(3) was worked out twice. This **repeated work** adds up quickly.',
    },
    {
      kind: 'say',
      caption:
        'The number of calls almost doubles each time n goes up by one. That is about **O(2ⁿ)** time. fib(30) makes over a million calls.',
    },

    { kind: 'chapter', chapterId: 'memoisation' },
    {
      kind: 'say',
      caption:
        '**Memoisation** fixes this. It saves each answer the first time it is worked out, and looks it up after that.',
    },
    { kind: 'trace', operation: 'recursion.fibMemo', input: { n: 5 } },
    {
      kind: 'say',
      caption:
        'This time it made 9 calls instead of 15. Each fib(k) is worked out only once, so it takes **O(n)** time, plus O(n) space to store the saved answers.',
    },
    {
      kind: 'say',
      caption:
        'Solving each smaller problem only once is the main idea behind **dynamic programming**.',
    },

    { kind: 'chapter', chapterId: 'stack-overflow' },
    {
      kind: 'say',
      caption:
        'What happens if there is no base case? Every call makes another call, and none of them ever returns.',
    },
    { kind: 'trace', operation: 'recursion.noBaseCase', input: { n: 3 } },
    {
      kind: 'say',
      caption:
        'A real call stack can hold thousands of frames, but not an unlimited number. Without a base case, the stack always runs out of space.',
    },
    {
      kind: 'say',
      caption:
        'Even with a base case, very deep recursion can overflow the stack. A loop can do the same work using only O(1) stack space.',
    },
    { kind: 'say', caption: 'Try factorial, Fibonacci and the memo in the **Sandbox**.' },
  ],
};
