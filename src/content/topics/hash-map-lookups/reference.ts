import type { Reference } from '../../schema';

/** Hash Map Lookups cheat sheet (F-801 – F-803), with the pattern tabs (docs/patterns.md §2.2). */
export const reference = {
  topicId: 'hash-map-lookups',
  tabs: [
    {
      id: 'spot-it',
      title: 'Spot it',
      blocks: [
        {
          kind: 'text',
          text: 'Store what you pass in a hash map, so each later question is one lookup instead of a scan.',
        },
        {
          kind: 'table',
          columns: ['Clue in the question', 'Map from → to'],
          rows: [
            ['A **pair** with a target sum, input **not sorted**', 'value → index'],
            ['“Have I **seen** this before?”, duplicates', 'value → seen'],
            ['**How many** of each, anagrams, most common', 'item → count'],
            ['**First** item that is unique', 'item → count, then a second pass'],
            ['Group items that share something', 'shared key → list of items'],
          ],
        },
        { kind: 'heading', text: 'What it replaces' },
        {
          kind: 'text',
          text: 'Searching the earlier items again for every item: **O(n²)** time. With a map: **O(n)** time and **O(n)** extra space.',
        },
      ],
    },
    {
      id: 'template',
      title: 'Template',
      blocks: [
        {
          kind: 'bullets',
          items: [
            '**Make** an empty map.',
            '**Walk** the items once.',
            '**Look up** what this item needs. If it’s there, you have the answer.',
            '**Store** what later items will need.',
          ],
        },
        {
          kind: 'text',
          text: 'Per problem, change only the key and the value: value → index for pair sum, letter → count for anagrams.',
        },
        { kind: 'heading', text: 'Pitfalls' },
        {
          kind: 'bullets',
          items: [
            'Look up **before** you store, or an item can pair with itself.',
            'When comparing two words, check the **lengths** first.',
            'A map costs **O(n)** space. On sorted input, two pointers may need only O(1).',
            'Lookups are O(1) on average. Many keys landing in the same bucket make them slower.',
          ],
        },
      ],
    },
    {
      id: 'problems',
      title: 'Problems',
      blocks: [
        {
          kind: 'table',
          columns: ['Problem', 'Twist', 'Time', 'Space'],
          rows: [
            ['Pair with a target sum (unsorted)', 'Look up target − item', 'O(n)', 'O(n)'],
            ['Valid anagram', 'Count up, then down', 'O(n)', 'O(k)'],
            ['First unique character', 'Count, then a second pass', 'O(n)', 'O(k)'],
            ['Contains a duplicate', 'Stop at the first value already seen', 'O(n)', 'O(n)'],
            ['Group anagrams', 'Key: the word’s letters sorted', 'O(n·m log m)', 'O(n·m)'],
            [
              'Longest run of consecutive numbers',
              'A set; start only where n − 1 is missing',
              'O(n)',
              'O(n)',
            ],
          ],
        },
        {
          kind: 'text',
          text: 'k is the number of different letters, m the length of a word.',
        },
      ],
    },
  ],
} satisfies Reference;
