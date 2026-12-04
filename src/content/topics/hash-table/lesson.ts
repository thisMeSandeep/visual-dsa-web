import type { LessonRecipe } from '../../schema';

/**
 * The Hash Table lesson (ALGORITHM-CATALOG H1): a phone book of names and numbers. With the
 * letter-sum hash, Sid, Jim and Kat all hash to 288, so the collisions are real. The early
 * chapters use a load limit of 1 so the table only resizes in the chapter about resizing.
 */
// Typed rather than `satisfies`, like the other lessons, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'hash-table',
  segments: [
    { kind: 'chapter', chapterId: 'introduction' },
    {
      kind: 'setup',
      structure: 'hash-table',
      input: {
        entries: { Ann: '555-0142', Ben: '555-0187', Sid: '555-0199' },
        loadLimit: 1,
      },
    },
    {
      kind: 'say',
      caption:
        'A **hash table** stores **key–value pairs**. In this example, the keys are names and the values are phone numbers, like in a phone book.',
    },
    {
      kind: 'say',
      caption:
        'The table has a column of **buckets**. Each name is stored in one bucket, so you can go straight to that bucket to find it.',
    },
    {
      kind: 'say',
      caption:
        'How do we know which bucket to use? The key itself decides, using a **hash function**.',
    },

    { kind: 'chapter', chapterId: 'hash-function' },
    { kind: 'setup', structure: 'hash-table', input: { loadLimit: 1 } },
    {
      kind: 'say',
      caption:
        'A **hash function** turns a key into a number. This simple one adds up the codes of its letters.',
    },
    { kind: 'trace', operation: 'hash-table.hash', input: { key: 'Sid' } },
    {
      kind: 'say',
      caption:
        'There are only 5 buckets, so we divide the number by 5 and keep the remainder. This is written **mod 5**. The remainder is always between 0 and 4, so it always matches a bucket.',
    },
    {
      kind: 'say',
      caption: 'The same key always gives the same bucket. That’s what lets you find it again.',
    },

    { kind: 'chapter', chapterId: 'inserting-keys' },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Sid', value: '555-0199' } },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Ann', value: '555-0142' } },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Ben', value: '555-0187' } },
    {
      kind: 'say',
      caption:
        'Each put follows the same steps. Hash the key, go to its bucket, and store the pair there. There is no searching, so it takes **O(1)** time.',
    },

    { kind: 'chapter', chapterId: 'collision' },
    {
      kind: 'say',
      caption:
        'Now let’s add Jim. The letter codes of J, i and m happen to add up to 288, which is the same total as S, i and d.',
    },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Jim', value: '555-0110' } },
    {
      kind: 'say',
      caption:
        'Two keys now want the same bucket. This is called a **collision**. There are far more possible keys than buckets, so collisions cannot be avoided.',
    },

    { kind: 'chapter', chapterId: 'chaining' },
    {
      kind: 'say',
      caption:
        'This table handles collisions with **separate chaining**. Each bucket holds a chain, which is a list of all the keys that land in that bucket.',
    },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Kat', value: '555-0101' } },
    {
      kind: 'say',
      caption:
        'A good hash function spreads the keys out, so the chains stay short. This hash function is weak, because Sid, Jim and Kat all add up to 288.',
    },

    { kind: 'chapter', chapterId: 'search' },
    { kind: 'trace', operation: 'hash-table.get', input: { key: 'Kat' } },
    { kind: 'trace', operation: 'hash-table.get', input: { key: 'Zoe' } },
    {
      kind: 'say',
      caption:
        'Search hashes the key to find its bucket, and then checks only that bucket’s chain. This takes **O(1)** time on average.',
    },
    {
      kind: 'say',
      caption:
        'In the worst case, every key lands in the same bucket. Then search has to check every key, which takes **O(n)** time.',
    },

    { kind: 'chapter', chapterId: 'delete' },
    { kind: 'trace', operation: 'hash-table.remove', input: { key: 'Jim' } },
    {
      kind: 'say',
      caption: 'Delete finds the key in the same way, and then removes it from its chain.',
    },

    { kind: 'chapter', chapterId: 'load-factor' },
    {
      kind: 'setup',
      structure: 'hash-table',
      input: { entries: { Ann: '555-0142', Ben: '555-0187', Mia: '555-0175' }, size: 4 },
    },
    {
      kind: 'say',
      caption:
        'The **load factor** is the number of keys divided by the number of buckets. Here it is 3 ÷ 4 = 0.75. The fuller the table is, the longer its chains become.',
    },
    {
      kind: 'say',
      caption:
        'So a hash table sets a limit on its load factor, often 0.75. If a new put would go over this limit, the table makes itself bigger first.',
    },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Sid', value: '555-0199' } },
    {
      kind: 'say',
      caption:
        'Every key had to be **rehashed**, because a key’s bucket depends on the size of the table. The table doubles its size each time, so this slow step happens rarely.',
    },

    { kind: 'chapter', chapterId: 'open-addressing' },
    {
      kind: 'setup',
      structure: 'hash-table',
      input: { strategy: 'probing', size: 7 },
    },
    {
      kind: 'say',
      caption:
        '**Open addressing** is another way to handle collisions. It stores every key directly in the buckets, with only one key per bucket. There are no chains.',
    },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Sid', value: '555-0199' } },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Jim', value: '555-0110' } },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Kat', value: '555-0101' } },
    {
      kind: 'say',
      caption:
        'When a collision happens, **linear probing** tries the next bucket. If that one is full, it tries the one after it, and so on, until it finds a free bucket.',
    },
    { kind: 'trace', operation: 'hash-table.get', input: { key: 'Kat' } },
    {
      kind: 'say',
      caption:
        'Search follows the same path as insert. If it reaches an empty bucket, it stops, because the key cannot be any further along.',
    },

    { kind: 'chapter', chapterId: 'tombstones' },
    {
      kind: 'say',
      caption:
        'Now let’s delete Jim. If we simply emptied bucket 2, a later search for Kat would stop at that empty bucket and never find Kat.',
    },
    { kind: 'trace', operation: 'hash-table.remove', input: { key: 'Jim' } },
    { kind: 'trace', operation: 'hash-table.get', input: { key: 'Kat' } },
    { kind: 'trace', operation: 'hash-table.put', input: { key: 'Leo', value: '555-0123' } },
    {
      kind: 'say',
      caption:
        'Searches skip over tombstones and keep going. Inserts can reuse a tombstone’s bucket. When the table is resized, all the tombstones are removed.',
    },
  ],
};
