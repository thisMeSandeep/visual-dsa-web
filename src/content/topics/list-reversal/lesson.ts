import type { LessonRecipe } from '../../schema';

/**
 * The In-place List Reversal lesson (docs/patterns.md PT-7), in the pattern shape (§2.1): the
 * clues, a recap of Singly Linked List's reversal (run with that topic's own structure), then
 * reversing a sublist, groups of k and a palindrome check, and the template with its pitfalls.
 */
// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'list-reversal',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    {
      kind: 'setup',
      structure: 'list-reversal',
      input: { values: ['1', '2', '3', '4', '5', '6'] },
    },
    {
      kind: 'say',
      caption:
        'Some linked list questions ask you to turn part of the list around: one stretch of it, every group of k nodes, or its second half.',
    },
    {
      kind: 'say',
      caption:
        'You could copy the values into an array, reverse that and copy them back: **O(n)** extra space. Re-aiming the next pointers where they are needs **O(1)**.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “reverse the nodes from left to right”, “reverse in groups of k”, “is the list a palindrome” or “reorder the list”, with O(1) extra space.',
    },

    { kind: 'chapter', chapterId: 'three-pointers' },
    { kind: 'setup', structure: 'linked-list', input: { values: ['1', '2', '3'] } },
    {
      kind: 'say',
      caption:
        'First, a recap of reversing a whole list, from the **Singly Linked List** topic. Three pointers walk it: **prev**, **cur** and **next**.',
    },
    { kind: 'trace', operation: 'linked-list.reverse' },
    {
      kind: 'say',
      caption:
        'Every problem here runs this same loop. What changes is which part of the list it runs on, what prev starts as, and how the part is joined back on.',
    },

    { kind: 'chapter', chapterId: 'sublist' },
    {
      kind: 'setup',
      structure: 'list-reversal',
      input: { values: ['1', '2', '3', '4', '5'] },
    },
    {
      kind: 'say',
      caption:
        'Reverse only the nodes at indices 1 to 3: 2, 3 and 4. The 1 before the part and the 5 after it must stay where they are, joined on.',
    },
    { kind: 'trace', operation: 'list-reversal.reverseBetween', input: { left: 1, right: 3 } },
    {
      kind: 'say',
      caption:
        'Starting prev at **after** instead of null joins the far end for free. Only one more link is needed: before → the part’s new front.',
    },
    {
      kind: 'say',
      caption:
        'When the part starts at the head, there is no node before it. Then **head** itself moves to the new front.',
    },

    { kind: 'chapter', chapterId: 'groups' },
    {
      kind: 'setup',
      structure: 'list-reversal',
      input: { values: ['1', '2', '3', '4', '5', '6', '7', '8'] },
    },
    {
      kind: 'say',
      caption:
        'Now reverse every group of **k = 3** nodes. Each group is a sublist: count k nodes, reverse them, join them on, and move to the next group.',
    },
    { kind: 'trace', operation: 'list-reversal.reverseGroups', input: { k: 3 } },
    {
      kind: 'say',
      caption:
        'A group’s first node ends up as its last, so it becomes **before** for the next group. Each node is flipped once: **O(n)** time.',
    },

    { kind: 'chapter', chapterId: 'palindrome' },
    {
      kind: 'setup',
      structure: 'list-reversal',
      input: { values: ['1', '2', '3', '2', '1'] },
    },
    {
      kind: 'say',
      caption:
        'Does this list read the same both ways? A singly linked list can’t be walked backwards, so reverse its second half and walk both halves forwards.',
    },
    { kind: 'trace', operation: 'list-reversal.palindrome' },
    {
      kind: 'say',
      caption:
        'Three patterns in one: fast and slow pointers find the middle, an in-place reversal turns the second half round, and two pointers compare.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: find **before** and **after** around the part. Reverse it with prev starting at after. Then point before (or head) at the new front.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: save **next** before you flip, or the rest of the list is lost. And remember the part’s first node: it becomes the last, where the next part joins on.',
    },
    {
      kind: 'say',
      caption:
        'If the caller still needs the list after a palindrome check, reverse the second half back before you return.',
    },
    {
      kind: 'say',
      caption: 'Try your own lists, parts and group sizes in the **Sandbox**.',
    },
  ],
};
