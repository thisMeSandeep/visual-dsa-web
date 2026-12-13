import type { SandboxConfig } from '../../schema';

/** Merge Intervals Play mode (docs/patterns.md PT-13): one tool per problem, on typed intervals. */
export const sandbox = [
  {
    topicId: 'merge-intervals',
    id: 'merge',
    label: 'Merge',
    structure: 'merge-intervals',
    operations: [{ id: 'merge', label: 'Merge', input: 'intervals' }],
    presets: [
      {
        id: 'mixed',
        label: 'Mixed',
        input: {
          intervals: [
            [7, 11],
            [1, 4],
            [8, 9],
            [3, 5],
            [12, 14],
          ],
        },
        hint: 'Run **Merge**: two overlap, one is inside another, and one stands alone.',
      },
      {
        id: 'touching',
        label: 'Touching',
        input: {
          intervals: [
            [1, 4],
            [4, 6],
            [6, 9],
          ],
        },
        hint: 'Each one starts just as the one before ends. Here that counts as joined.',
      },
      {
        id: 'chain',
        label: 'A chain',
        input: {
          intervals: [
            [1, 5],
            [4, 8],
            [7, 11],
            [10, 14],
          ],
        },
        hint: '1–5 never meets 10–14, but the ones between join them all into one.',
      },
      {
        id: 'apart',
        label: 'No overlaps',
        input: {
          intervals: [
            [9, 11],
            [1, 3],
            [5, 7],
          ],
        },
        hint: 'Nothing overlaps, so merging only puts them in order.',
      },
      {
        id: 'equal',
        label: 'All equal',
        input: {
          intervals: [
            [2, 6],
            [2, 6],
            [2, 6],
          ],
        },
        hint: 'Three copies of one interval. Run **Merge** to see what’s left.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'No intervals yet. Type some, like 3-5, 1-4, or use the Random button.',
      },
    ],
    stats: [
      { label: 'Intervals', key: 'size' },
      { label: 'Merged', key: 'result' },
    ],
  },
  {
    topicId: 'merge-intervals',
    id: 'insert',
    label: 'Insert',
    structure: 'insert-interval',
    operations: [{ id: 'insert', label: 'Insert', input: 'intervals-interval' }],
    presets: [
      {
        id: 'overlaps-two',
        label: 'Overlaps two',
        input: {
          intervals: [
            [1, 3],
            [5, 7],
            [8, 10],
            [12, 14],
          ],
          added: [6, 9],
        },
        hint: 'Run **Insert**: 6–9 takes in the two it overlaps, and the rest are copied.',
      },
      {
        id: 'in-a-gap',
        label: 'In a gap',
        input: {
          intervals: [
            [1, 3],
            [10, 12],
          ],
          added: [5, 8],
        },
        hint: '5–8 overlaps nothing, so it slots in between.',
      },
      {
        id: 'covers-all',
        label: 'Covers all',
        input: {
          intervals: [
            [3, 5],
            [7, 8],
            [10, 12],
          ],
          added: [1, 14],
        },
        hint: 'The new one covers the whole list, so only it is left.',
      },
      {
        id: 'untidy',
        label: 'Untidy list',
        input: {
          intervals: [
            [9, 12],
            [1, 5],
            [3, 6],
          ],
          added: [7, 8],
        },
        hint: 'This list had overlaps and wasn’t sorted, so it has been merged first.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: { added: [4, 7] },
        hint: 'The list is empty, so the new one is the whole answer.',
      },
    ],
    stats: [
      { label: 'In the list', key: 'size' },
      { label: 'Result', key: 'result' },
    ],
  },
  {
    topicId: 'merge-intervals',
    id: 'rooms',
    label: 'Rooms',
    structure: 'meeting-rooms',
    operations: [{ id: 'rooms', label: 'Count rooms', input: 'intervals' }],
    presets: [
      {
        id: 'three',
        label: 'Three at once',
        input: {
          intervals: [
            [2, 7],
            [8, 10],
            [1, 4],
            [4, 6],
            [3, 5],
          ],
        },
        hint: 'Run **Count rooms** and watch the line sweep through time.',
      },
      {
        id: 'back-to-back',
        label: 'Back to back',
        input: {
          intervals: [
            [1, 4],
            [4, 7],
            [7, 10],
          ],
        },
        hint: 'Each meeting starts as the last one ends, so one room is enough.',
      },
      {
        id: 'all-day',
        label: 'One long one',
        input: {
          intervals: [
            [1, 14],
            [2, 5],
            [6, 9],
            [10, 13],
          ],
        },
        hint: 'One meeting lasts all day. How many rooms do the other three need?',
      },
      {
        id: 'equal',
        label: 'All equal',
        input: {
          intervals: [
            [3, 8],
            [3, 8],
            [3, 8],
          ],
        },
        hint: 'All at the same time, so each needs a room of its own.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'No meetings, so no rooms. Type some, like 1-4, 2-6, or use the Random button.',
      },
    ],
    stats: [
      { label: 'Meetings', key: 'size' },
      { label: 'Rooms', key: 'result' },
    ],
  },
  {
    topicId: 'merge-intervals',
    id: 'most',
    label: 'Most',
    structure: 'most-intervals',
    operations: [{ id: 'keep', label: 'Keep the most', input: 'intervals' }],
    presets: [
      {
        id: 'clashes',
        label: 'Clashes',
        input: {
          intervals: [
            [1, 8],
            [2, 4],
            [3, 6],
            [5, 7],
            [7, 10],
            [9, 12],
          ],
        },
        hint: 'Run **Keep the most**. 1–8 starts first, but is it worth keeping?',
      },
      {
        id: 'short-in-the-way',
        label: 'Short but bad',
        input: {
          intervals: [
            [1, 6],
            [5, 8],
            [7, 12],
          ],
        },
        hint: 'The shortest one, 5–8, overlaps both of the others. Going by length would keep only one.',
      },
      {
        id: 'apart',
        label: 'No overlaps',
        input: {
          intervals: [
            [6, 8],
            [1, 3],
            [10, 13],
          ],
        },
        hint: 'None of them overlap, so they all stay.',
      },
      {
        id: 'equal',
        label: 'All equal',
        input: {
          intervals: [
            [2, 6],
            [2, 6],
            [2, 6],
          ],
        },
        hint: 'All the same, so only one can stay.',
      },
      {
        id: 'empty',
        label: 'Empty',
        input: {},
        hint: 'No intervals yet. Type some, like 3-5, 1-4, or use the Random button.',
      },
    ],
    stats: [
      { label: 'Intervals', key: 'size' },
      { label: 'Kept', key: 'result' },
    ],
  },
] satisfies SandboxConfig[];
