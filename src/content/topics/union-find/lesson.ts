import type { LessonRecipe } from '../../schema';

/**
 * The Union-Find lesson (docs/patterns.md PT-16), in the pattern shape (§2.1): the clues, the
 * groups as trees, the two operations, then the two ways to keep the trees short, and two
 * problems on a graph.
 *
 * The same three joins (B–A, C–A, D–A) make a chain by the simple rule and a flat tree by rank.
 * In the counting graph, A–D comes last: it joins nothing, and finding D's leader flattens D → C
 * → A. In the other, A–E closes a loop of five, so E–F is never read.
 */
const PLACES = {
  A: [0.06, 0.5],
  B: [0.36, 0.08],
  C: [0.36, 0.92],
  D: [0.66, 0.08],
  E: [0.66, 0.92],
  F: [0.94, 0.5],
};
const CABLES = { nodes: PLACES, edges: ['A-B', 'C-D', 'E-F'] };
const PIECES = {
  nodes: { ...PLACES, G: [0.94, 0.06] },
  edges: ['A-B', 'C-D', 'B-D', 'E-F', 'A-D'],
};
const LOOP = {
  nodes: {
    A: [0.06, 0.5],
    B: [0.28, 0.08],
    C: [0.64, 0.08],
    D: [0.64, 0.92],
    E: [0.28, 0.92],
    F: [0.94, 0.5],
  },
  edges: ['A-B', 'B-C', 'D-E', 'C-D', 'A-E', 'C-F'],
};

// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'union-find',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    { kind: 'setup', structure: 'graph', input: CABLES },
    {
      kind: 'say',
      caption:
        'Computers are being joined by cables, one cable at a time. After each one, somebody asks: can A reach D **yet**?',
    },
    {
      kind: 'trace',
      operation: 'graph.addEdge',
      input: { from: 'B', to: 'C' },
      captions: { '0': 'A new cable, **B–C**. Now A can reach D, through B and C.' },
    },
    {
      kind: 'say',
      caption:
        'The slow way searches the graph again after every cable. Each search is **O(V + E)**, and nearly all of it repeats the one before.',
    },
    {
      kind: 'say',
      caption:
        'Listen for things that keep getting **joined**, then “are these two **connected**?”, “how many **groups**?” or “which link is **extra**?”.',
    },
    {
      kind: 'say',
      caption:
        '**Union-find** keeps track of the groups as links arrive, so each question takes almost no time. It can only join groups, never split them.',
    },

    { kind: 'chapter', chapterId: 'groups' },
    {
      kind: 'setup',
      structure: 'union-find',
      input: { items: 'ABCDEF', links: ['B-A', 'C-A', 'E-D'] },
    },
    {
      kind: 'say',
      caption:
        'Six items in three groups. Each item points up at its **parent**, and the one at the top is the group’s **leader**.',
    },
    {
      kind: 'say',
      caption:
        'It’s all kept in one array, the row below: each cell holds the parent of the letter under it. A leader is its **own** parent, like A, D and F.',
    },
    {
      kind: 'say',
      caption:
        'Two items are in the same group when they have the **same leader**. It doesn’t matter who leads, only that the whole group agrees.',
    },

    { kind: 'chapter', chapterId: 'union-and-find' },
    { kind: 'setup', structure: 'union-find', input: { items: 'ABCDEF' } },
    {
      kind: 'say',
      caption:
        'At the start everyone is alone, and leads a group of one. There are two operations, and **union** is the one that joins.',
    },
    { kind: 'trace', operation: 'union-find.union', input: { a: 'A', b: 'B' } },
    { kind: 'trace', operation: 'union-find.union', input: { a: 'C', b: 'D' } },
    { kind: 'trace', operation: 'union-find.union', input: { a: 'B', b: 'D' } },
    {
      kind: 'say',
      caption:
        'It joined the **leaders**, A and C, not B and D. If D alone had moved over to B, C would have been left behind.',
    },
    {
      kind: 'say',
      caption:
        '**Find** is the other operation: who leads this item’s group? Start at the item and follow the parents up.',
    },
    { kind: 'trace', operation: 'union-find.find', input: { a: 'D' } },
    {
      kind: 'say',
      caption: 'Are A and D connected? Compare their leaders. Union does that for you.',
    },
    { kind: 'trace', operation: 'union-find.union', input: { a: 'A', b: 'D' } },

    { kind: 'chapter', chapterId: 'compression' },
    {
      kind: 'setup',
      structure: 'union-find',
      input: { items: 'ABCDE', links: ['B-A', 'C-B', 'D-C', 'E-D'] },
    },
    {
      kind: 'say',
      caption:
        'A find takes as many steps as the item is deep. In a long chain like this one, that’s **O(n)**, no better than a list.',
    },
    { kind: 'trace', operation: 'union-find.findCompress', input: { a: 'E' } },
    {
      kind: 'say',
      caption:
        'This is **path compression**. Find walks past these items anyway, so pointing them at the leader on the way back costs very little.',
    },
    { kind: 'trace', operation: 'union-find.find', input: { a: 'E' } },
    {
      kind: 'say',
      caption: 'The groups haven’t changed, only the arrows. Every later find here is quick.',
    },

    { kind: 'chapter', chapterId: 'rank' },
    { kind: 'setup', structure: 'union-find', input: { items: 'ABCD', levels: 3 } },
    {
      kind: 'say',
      caption:
        'Where do long chains come from? So far union has put the **second** leader under the first, whichever tree is taller.',
    },
    { kind: 'trace', operation: 'union-find.union', input: { a: 'B', b: 'A' } },
    { kind: 'trace', operation: 'union-find.union', input: { a: 'C', b: 'A' } },
    { kind: 'trace', operation: 'union-find.union', input: { a: 'D', b: 'A' } },
    {
      kind: 'say',
      caption:
        'Each time, the whole tree went under a single item, and got one level **taller**. Now make the same three joins with more care.',
    },
    { kind: 'setup', structure: 'union-find', input: { items: 'ABCD', levels: 3, ranks: true } },
    {
      kind: 'say',
      caption:
        'Give each leader a **rank**: the most levels its tree can have under it. **Union by rank** puts the lower rank under the higher.',
    },
    { kind: 'trace', operation: 'union-find.unionByRank', input: { a: 'B', b: 'A' } },
    { kind: 'trace', operation: 'union-find.unionByRank', input: { a: 'C', b: 'A' } },
    { kind: 'trace', operation: 'union-find.unionByRank', input: { a: 'D', b: 'A' } },
    {
      kind: 'say',
      caption:
        'One level, not three. A rank only goes up when two **equal** ranks meet, so with n items it never passes **log₂ n**.',
    },
    {
      kind: 'say',
      caption:
        'With both tricks, a find takes **O(α(n))** on average. α grows so slowly that it’s at most 4 for any n you’ll ever meet: **nearly O(1)**.',
    },
    {
      kind: 'say',
      caption:
        'Union by **size** works just as well: the smaller group goes under the larger. Kruskal’s algorithm does that in Minimum Spanning Tree.',
    },

    { kind: 'chapter', chapterId: 'count-groups' },
    { kind: 'setup', structure: 'graph', input: PIECES },
    {
      kind: 'say',
      caption:
        'How many **separate groups** do these edges make? Start with 7, one for each vertex, and take one off for each edge that joins two.',
    },
    { kind: 'trace', operation: 'graph.countGroups' },
    {
      kind: 'say',
      caption:
        'A depth-first search can count groups too, if you have the whole graph. Union-find has the count ready after **every** edge.',
    },

    { kind: 'chapter', chapterId: 'extra-edge' },
    { kind: 'setup', structure: 'graph', input: LOOP },
    {
      kind: 'say',
      caption:
        'This network should have no loops, but somebody added one edge too many. Which edge closes the loop?',
    },
    { kind: 'trace', operation: 'graph.extraEdge' },
    {
      kind: 'say',
      caption:
        'It stopped there, without reading C–F. Each edge takes nearly O(1), so reading them all takes nearly **O(the number of edges)**.',
    },
    {
      kind: 'say',
      caption:
        'A tree with n vertices has exactly **n − 1** edges. One more always makes a loop, and this finds the edge to take out.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: **find both leaders**. The same? They’re already together. Different? **Point one at the other**, and take one off the count.',
    },
    {
      kind: 'say',
      caption:
        'It works on anything you can number: people, accounts, or grid cells, with **row × columns + column** as a cell’s number.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: joining the **items**, not their leaders; comparing **parents**, not leaders; and taking one off the count when nothing was joined.',
    },
    {
      kind: 'say',
      caption:
        'It can’t **remove** a link, and it can’t show the **path** between two items. If you need the path, search the graph instead.',
    },
    {
      kind: 'say',
      caption: 'Join items of your own, or draw a graph, in the **Sandbox**.',
    },
  ],
};
