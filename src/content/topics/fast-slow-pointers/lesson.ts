import type { LessonRecipe } from '../../schema';

/**
 * The Fast & Slow Pointers lesson (docs/patterns.md PT-6), in the pattern shape (§2.1): the
 * clues, the two speeds, the middle of a list, detecting a cycle, finding where it starts, then
 * the template and its pitfalls. A cycle is drawn as a loop from the last node over the row.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'fast-slow-pointers',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'fast-slow-pointers',
      input: { values: ['1', '2', '3', '4', '5', '6'], loop: 2 },
    },
    {
      kind: 'say',
      caption:
        'Some linked list questions give you one pass and no extra memory: find the middle, spot a loop, or find where a loop begins.',
    },
    {
      kind: 'say',
      caption:
        'The easy way remembers every node in a hash set: **O(n)** extra space. Two pointers moving at different speeds need only **O(1)**.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “middle of a linked list”, “does it loop”, “where does the cycle start”, or “find the duplicate” with O(1) space.',
    },

    { kind: 'chapter', chapterId: 'two-speeds' },
    {
      kind: 'setup',
      structure: 'fast-slow-pointers',
      input: { values: ['1', '2', '3', '4', '5'] },
    },
    {
      kind: 'say',
      caption:
        '**slow** moves one node at a time; **fast** moves two. After any number of rounds, fast has gone twice as far as slow.',
    },
    {
      kind: 'say',
      caption:
        'So when fast reaches the end, slow is halfway. And if the list loops, fast never reaches an end: it laps round and catches slow.',
    },

    { kind: 'chapter', chapterId: 'middle' },
    {
      kind: 'say',
      caption: 'Where is the middle of this list? You don’t know its length, and you get one pass.',
    },
    { kind: 'trace', operation: 'fast-slow-pointers.middle' },
    {
      kind: 'setup',
      structure: 'fast-slow-pointers',
      input: { values: ['1', '2', '3', '4', '5', '6'] },
    },
    {
      kind: 'say',
      caption: 'With an even number of nodes, there are two middles. Which one does slow stop on?',
    },
    { kind: 'trace', operation: 'fast-slow-pointers.middle' },
    {
      kind: 'say',
      caption:
        'fast runs off the end, and slow stops on the **second** middle. Check which one a problem wants.',
    },

    { kind: 'chapter', chapterId: 'cycle' },
    {
      kind: 'setup',
      structure: 'fast-slow-pointers',
      input: { values: ['1', '2', '3', '4', '5', '6'], loop: 2 },
    },
    {
      kind: 'say',
      caption:
        'This list’s last node points back to 3 instead of null. Following next from the head never ends. How can you tell, without remembering nodes?',
    },
    { kind: 'trace', operation: 'fast-slow-pointers.hasCycle' },
    {
      kind: 'say',
      caption:
        'Inside the loop, fast gains one node on slow every round, so it can’t jump over it. They meet within one lap of slow: **O(n)** time, **O(1)** space.',
    },
    {
      kind: 'setup',
      structure: 'fast-slow-pointers',
      input: { values: ['1', '2', '3', '4', '5'] },
    },
    { kind: 'say', caption: 'Without a loop, fast simply reaches the end.' },
    { kind: 'trace', operation: 'fast-slow-pointers.hasCycle' },

    { kind: 'chapter', chapterId: 'cycle-start' },
    {
      kind: 'setup',
      structure: 'fast-slow-pointers',
      input: { values: ['1', '2', '3', '4', '5', '6', '7'], loop: 2 },
    },
    {
      kind: 'say',
      caption:
        'Now find **where** the loop starts. Meeting tells you there’s a cycle; a second phase finds its first node.',
    },
    { kind: 'trace', operation: 'fast-slow-pointers.cycleStart' },
    {
      kind: 'say',
      caption:
        'Why it works: the head and the meeting point are the same number of steps from the start of the loop, counting whole laps. So moving one at a time, they meet there.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: slow = fast = head. While fast and fast.next exist, move slow one node and fast two, then check what the problem needs.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: check **fast and fast.next** before jumping two, or you step off the end. And compare **nodes**, not values: two nodes can hold the same value.',
    },
    {
      kind: 'say',
      caption: 'For the first of two middles instead, start fast one node ahead, at head.next.',
    },
    {
      kind: 'say',
      caption:
        'The same idea finds a repeated number in an array of 1 to n: treat each value as a pointer to the next index, and look for the loop.',
    },
    { kind: 'say', caption: 'Try your own lists and loops in the **Sandbox**.' },
  ],
};
