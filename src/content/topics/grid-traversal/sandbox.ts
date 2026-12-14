import type { SandboxConfig } from '../../schema';

/**
 * Grid Traversal Play mode (docs/patterns.md PT-14): one tool per problem, each on a grid the
 * learner can draw on. Grids are rows of . (open), # (blocked), S (a start) and G (the goal).
 */
export const sandbox = [
  {
    topicId: 'grid-traversal',
    id: 'fill',
    label: 'Fill',
    structure: 'flood-fill',
    editor: { brushes: ['wall', 'start'] },
    operations: [{ id: 'fill', label: 'Flood fill' }],
    presets: [
      {
        id: 'two-rooms',
        label: 'Two rooms',
        input: { rows: ['.S.#..', '#..#..', '...#.#', '.#..#.'] },
        hint: 'Run **Flood fill**. Then click a cell in the wall to open it, and fill again.',
      },
      {
        id: 'open',
        label: 'All open',
        input: { rows: ['.....', '.....', '..S..', '.....'] },
        hint: 'No walls at all. Which way does depth-first go, and when does it turn?',
      },
      {
        id: 'spiral',
        label: 'Spiral',
        input: { rows: ['S.....', '#####.', '....#.', '.##.#.', '......'] },
        hint: 'One long corridor, so the call stack gets one call deeper at every cell.',
      },
      {
        id: 'shut-in',
        label: 'Shut in',
        input: { rows: ['..#..', '.#S#.', '..#..'] },
        hint: 'The start has walls on every side. How much can it fill?',
      },
    ],
    stats: [
      { label: 'Open cells', key: 'size' },
      { label: 'Filled', key: 'answer' },
    ],
  },
  {
    topicId: 'grid-traversal',
    id: 'islands',
    label: 'Islands',
    structure: 'count-islands',
    editor: { brushes: ['wall'] },
    operations: [{ id: 'count', label: 'Count islands' }],
    presets: [
      {
        id: 'four',
        label: 'Four',
        input: { rows: ['..#..', '.##.#', '####.', '.#...'] },
        hint: 'Run **Count islands**. Then click a cell to turn water into land, and count again.',
      },
      {
        id: 'corners',
        label: 'Corners only',
        input: { rows: ['.#.#.', '#.#.#', '.#.#.'] },
        hint: 'Every piece of land touches others, but only at corners. How many islands is that?',
      },
      {
        id: 'lake',
        label: 'With a lake',
        input: { rows: ['.....', '.###.', '.#.#.', '.###.', '.....'] },
        hint: 'A ring of land round a lake, with an island in the middle.',
      },
      {
        id: 'land',
        label: 'All land',
        input: { rows: ['.....', '.....', '.....'] },
        hint: 'All of it is land. One fill marks everything, but every cell still gets read.',
      },
      {
        id: 'water',
        label: 'All water',
        input: { rows: ['#####', '#####', '#####'] },
        hint: 'No land yet. Click a few cells to make some, then **Count islands**.',
      },
    ],
    stats: [
      { label: 'Land cells', key: 'size' },
      { label: 'Islands', key: 'answer' },
    ],
  },
  {
    topicId: 'grid-traversal',
    id: 'maze',
    label: 'Maze',
    structure: 'maze-path',
    editor: { brushes: ['wall', 'start', 'goal'] },
    operations: [{ id: 'path', label: 'Shortest path' }],
    presets: [
      {
        id: 'two-ways',
        label: 'Two ways',
        input: { rows: ['S....', '.###.', '..#..', '#.G.#'] },
        hint: 'Run **Shortest path**. Then block the short way with a click, and run it again.',
      },
      {
        id: 'open',
        label: 'All open',
        input: { rows: ['......', '.S....', '......', '....G.'] },
        hint: 'With no walls, the numbers spread out from S in the shape of a diamond.',
      },
      {
        id: 'winding',
        label: 'Winding',
        input: { rows: ['S.#...', '#.#.#.', '..#.#.', '.##.#.', '....#G'] },
        hint: 'Only one way through. The queue never gets long, because there’s rarely a choice.',
      },
      {
        id: 'no-way',
        label: 'No way',
        input: { rows: ['S..#..', '...#..', '..##..', '..#..G'] },
        hint: 'The goal is walled off. How does the search find out?',
      },
    ],
    stats: [
      { label: 'Open cells', key: 'size' },
      { label: 'Steps', key: 'answer' },
    ],
  },
  {
    topicId: 'grid-traversal',
    id: 'spread',
    label: 'Spread',
    structure: 'grid-spread',
    editor: { brushes: ['wall', 'start'] },
    operations: [{ id: 'spread', label: 'Spread' }],
    presets: [
      {
        id: 'two-fires',
        label: 'Two starts',
        input: { rows: ['S..#..', '.#.#..', '......', '.##.#.', '...#.S'] },
        hint: 'Run **Spread**. Then pick **Start**, click a cell to add another, and compare the time.',
      },
      {
        id: 'one',
        label: 'One start',
        input: { rows: ['.....', '.....', '..S..', '.....', '.....'] },
        hint: 'With a single start, this is plain breadth-first search.',
      },
      {
        id: 'cut-off',
        label: 'Cut off',
        input: { rows: ['S...#.', '....##', '..#...', '.....S'] },
        hint: 'One corner is walled off, so something is never reached.',
      },
      {
        id: 'all-starts',
        label: 'All starts',
        input: { rows: ['SSSS', 'SSSS', 'SSSS'] },
        hint: 'Every cell is a start. How long does that take?',
      },
      {
        id: 'none',
        label: 'No starts',
        input: { rows: ['.....', '..#..', '.....'] },
        hint: 'Nothing to spread yet. Pick **Start**, then click a few cells.',
      },
    ],
    stats: [
      { label: 'Open cells', key: 'size' },
      { label: 'Minutes', key: 'answer' },
    ],
  },
] satisfies SandboxConfig[];
