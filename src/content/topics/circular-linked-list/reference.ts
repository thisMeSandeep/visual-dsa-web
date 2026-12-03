import type { Reference } from '../../schema';

/** Circular Linked List cheat sheet (F-801 – F-803). */
export const reference = {
  topicId: 'circular-linked-list',
  tabs: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'text',
          text: 'A **circular linked list** is a singly linked list whose last node points back at the head instead of null.',
        },
        { kind: 'heading', text: 'Key ideas' },
        {
          kind: 'bullets',
          items: [
            'Keep a **tail** pointer: tail.next is the head, so both ends are O(1).',
            'A walk stops when it gets back to where it started, not at null.',
            'A single node points at itself.',
          ],
        },
        { kind: 'heading', text: 'Use it for' },
        {
          kind: 'bullets',
          items: [
            'Round-robin scheduling: processes, players taking turns.',
            'Playlists and slideshows that loop.',
            'Circular buffers built from nodes.',
          ],
        },
      ],
    },
    {
      id: 'complexity',
      title: 'Complexity',
      blocks: [
        {
          kind: 'table',
          columns: ['Operation', 'Time'],
          rows: [
            ['Insert at head or tail', 'O(1)'],
            ['Delete the head', 'O(1)'],
            ['Delete any value', 'O(n)'],
            ['Search', 'O(n)'],
            ['Next turn (rotate)', 'O(1)'],
          ],
        },
        { kind: 'text', text: 'Space: **O(n)**, one pointer per node.' },
      ],
    },
    {
      id: 'pitfalls',
      title: 'Pitfalls',
      blocks: [
        {
          kind: 'bullets',
          items: [
            'Looping until cur is null never ends: compare with the start node instead.',
            'Changing either end means re-aiming **tail.next** too.',
            'Deleting the last remaining node: set head and tail to null.',
            'Deleting the tail needs the node before it, so walk with **prev**.',
          ],
        },
      ],
    },
  ],
} satisfies Reference;
