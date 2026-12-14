import type { LessonRecipe } from '../../schema';

/**
 * The Grid Traversal lesson (docs/patterns.md PT-14), in the pattern shape (§2.1): the clues, a
 * grid as a graph, depth-first to fill an area, filling again and again to count areas,
 * breadth-first for the fewest steps, breadth-first from many starts, then the template.
 *
 * ROOMS is two areas with a wall between them, and the fill of the left one reaches three dead
 * ends. In MAZE the goal is 5 steps away going down, but a depth-first search, which tries right
 * before down, would come back with the 9-step way round. ISLANDS has two islands that only touch
 * at a corner.
 */
const ROOMS = ['.S.#..', '#..#..', '...#.#', '.#..#.'];
const PLAIN_ROOMS = ROOMS.map((row) => row.replace('S', '.'));
const ISLANDS = ['..#..', '.##.#', '####.', '.#...'];
const MAZE = ['S....', '.###.', '..#..', '#.G.#'];
const SPREAD = ['S..#..', '.#.#..', '......', '.##.#.', '...#.S'];

// Typed rather than `satisfies`, like the queue lesson, so the recipe literal isn't widened.
export const lesson: LessonRecipe = {
  topicId: 'grid-traversal',
  segments: [
    { kind: 'chapter', chapterId: 'spot-it' },
    { kind: 'setup', structure: 'grid', input: { rows: PLAIN_ROOMS } },
    {
      kind: 'say',
      caption:
        'Many problems hand you a **grid**: a maze, a map of land and water, or the pixels of a picture. You move from a cell to the ones beside it.',
    },
    {
      kind: 'say',
      caption:
        'Listen for “**connected**” cells, “how many **islands** or regions”, “the **fewest steps**” to a cell, or “how long until it **spreads** everywhere”.',
    },
    {
      kind: 'say',
      caption:
        'The slow way is to follow every possible route. Routes split at almost every cell, so there can be **exponentially** many.',
    },
    {
      kind: 'say',
      caption:
        'The pattern is to **mark each cell** the first time you reach it, and never enter it again. That’s one visit per cell: **O(rows × columns)**.',
    },

    { kind: 'chapter', chapterId: 'grid-as-graph' },
    {
      kind: 'say',
      caption:
        'A cell’s name is its row, then its column, both from 0. The top left is (0, 0), and (2, 1) is **two down, one across**.',
    },
    { kind: 'trace', operation: 'grid.links' },
    {
      kind: 'say',
      caption:
        'So a grid is a **graph** that nobody wrote down as one, and depth-first and breadth-first search both work on it.',
    },
    { kind: 'trace', operation: 'grid.neighbours', input: { row: 0, col: 2 } },

    { kind: 'chapter', chapterId: 'flood-fill' },
    { kind: 'setup', structure: 'flood-fill', input: { rows: ROOMS } },
    {
      kind: 'say',
      caption:
        '**Flood fill** finds every cell you can reach from **S**. It’s what a paint bucket does in a drawing app.',
    },
    {
      kind: 'say',
      caption:
        'It’s a **depth-first search**: fill a cell, then do the same for each neighbour. Below is the **call stack**, the cells whose calls haven’t ended.',
    },
    { kind: 'trace', operation: 'flood-fill.fill' },
    {
      kind: 'say',
      caption:
        'The room on the right is open too, but a wall cuts it off, so the fill never gets there. What was reached is one **connected area**.',
    },

    { kind: 'chapter', chapterId: 'islands' },
    { kind: 'setup', structure: 'count-islands', input: { rows: ISLANDS } },
    {
      kind: 'say',
      caption:
        'Now the solid cells are **water** and the open ones are **land**. An island is land joined side by side. How many are there?',
    },
    {
      kind: 'say',
      caption:
        'One flood fill finds one island. So read every cell, and start a new fill at each piece of land that no fill has reached yet.',
    },
    { kind: 'trace', operation: 'count-islands.count' },
    {
      kind: 'say',
      caption:
        'Islands 2 and 3 touch only at a **corner**, (1, 3) and (2, 4), so they’re separate. If a problem counts diagonals, try all **eight** directions.',
    },

    { kind: 'chapter', chapterId: 'maze' },
    { kind: 'setup', structure: 'maze-path', input: { rows: MAZE } },
    {
      kind: 'say',
      caption:
        'What’s the **fewest steps** from S to G? Depth-first would go right first, and come back with the long way round: 9 steps.',
    },
    {
      kind: 'say',
      caption:
        '**Breadth-first search** takes the nearest cells first. Its **queue** holds the cells it has found but not looked around yet.',
    },
    { kind: 'trace', operation: 'maze-path.path' },
    {
      kind: 'say',
      caption:
        'Why is the first way there the shortest? Every cell 4 steps away leaves the queue before any cell 5 steps away. Nothing nearer is left to find.',
    },

    { kind: 'chapter', chapterId: 'spreading' },
    { kind: 'setup', structure: 'grid-spread', input: { rows: SPREAD } },
    {
      kind: 'say',
      caption:
        'A fire starts at **both** S cells. Every minute it spreads to the open cells beside it. How long until it’s everywhere?',
    },
    {
      kind: 'say',
      caption:
        'You could search from each start and keep the smaller time for each cell, but that’s a whole search **per start**. One search can do it all.',
    },
    { kind: 'trace', operation: 'grid-spread.spread' },
    {
      kind: 'say',
      caption:
        'Each number is the time from the **nearest** start, whichever that is. It’s still one visit per cell, however many starts there are.',
    },
    {
      kind: 'say',
      caption:
        'This is **multi-source** BFS. It also answers “how far is each cell from its nearest shop?”: put every shop in the queue first.',
    },

    { kind: 'chapter', chapterId: 'template' },
    {
      kind: 'say',
      caption:
        'The template: step in four directions, skip what’s off the grid, blocked or already seen, and **mark** what’s left.',
    },
    {
      kind: 'say',
      caption:
        'To reach or count areas, use **DFS** or BFS. For the fewest steps or a time, use **BFS**. With many starts, put them all in the queue first.',
    },
    {
      kind: 'say',
      caption:
        'Pitfalls: reading a cell before checking it’s on the grid, mixing up rows and columns, and marking cells when they **leave** the queue, not when they join.',
    },
    {
      kind: 'say',
      caption:
        'On a big grid, a recursive fill can go one call deep for every cell and **overflow** the call stack. A queue, or a stack of your own, won’t.',
    },
    { kind: 'say', caption: 'Draw your own walls and starts in the **Sandbox**.' },
  ],
};
