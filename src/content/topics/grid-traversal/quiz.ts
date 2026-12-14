import type { Quiz } from '../../schema';

/** Grid Traversal quiz (docs/patterns.md PT-14). Each question links to its chapter. */
export const quiz = {
  topicId: 'grid-traversal',
  questions: [
    {
      id: 'which-paint',
      kind: 'multiple-choice',
      prompt:
        'In a picture made of coloured squares, change one square’s colour, and every square of the same colour joined to it. Which approach fits best?',
      options: [
        { id: 'fill', text: 'Flood fill from that square' },
        { id: 'scan', text: 'Change every square of that colour' },
        { id: 'window', text: 'A sliding window along each row' },
        { id: 'dp', text: 'Dynamic programming over the rows' },
      ],
      answer: 'fill',
      explanation:
        '“Joined to it” is the clue: only the connected area changes. A depth-first or breadth-first search from the square reaches exactly that. A scan would also change squares of that colour elsewhere.',
      chapterId: 'spot-it',
    },
    {
      id: 'which-robot',
      kind: 'multiple-choice',
      prompt:
        'A robot moves one square at a time across a warehouse floor with shelves in the way. Find the fewest moves to the loading door. Which approach fits best?',
      options: [
        { id: 'dfs', text: 'Depth-first search, stopping at the door' },
        { id: 'bfs', text: 'Breadth-first search from the robot' },
        { id: 'routes', text: 'Try every route and keep the shortest' },
        { id: 'pointers', text: 'Two pointers, from the robot and the door' },
      ],
      answer: 'bfs',
      explanation:
        '“The fewest moves”, where each costs the same, is breadth-first search: it reaches nearer squares first. Depth-first finds a route, but not always the shortest, and there can be exponentially many routes to try.',
      chapterId: 'maze',
    },
    {
      id: 'vertices-edges',
      kind: 'multiple-choice',
      prompt: 'Seen as a graph, what are the vertices and edges of a grid?',
      options: [
        { id: 'cells', text: 'Vertices are open cells; edges join cells side by side' },
        { id: 'rows', text: 'Vertices are rows; edges are columns' },
        { id: 'walls', text: 'Vertices are cells; edges are the walls' },
        { id: 'all', text: 'Vertices are cells; every two cells are joined' },
      ],
      answer: 'cells',
      explanation:
        'Each open cell is a vertex, with an edge to each open cell above, below, left or right of it. So a cell has at most four edges, and you can work them out instead of storing them.',
      chapterId: 'grid-as-graph',
    },
    {
      id: 'check-order',
      kind: 'multiple-choice',
      prompt: 'Before stepping to the next cell, what must the code check first?',
      options: [
        { id: 'on-grid', text: 'That it’s on the grid' },
        { id: 'open', text: 'That it’s open' },
        { id: 'seen', text: 'That it hasn’t been seen' },
        { id: 'goal', text: 'That it isn’t the goal' },
      ],
      answer: 'on-grid',
      explanation:
        'The other checks read the cell, and a cell off the grid isn’t there to read. Depending on the language that’s a crash, or a wrong cell: in Python, row −1 is the bottom row.',
      chapterId: 'grid-as-graph',
    },
    {
      id: 'count-neighbours',
      kind: 'multiple-choice',
      prompt: 'How many open neighbours does the top-left cell have? # is a wall.',
      context: '. . #\n# . .',
      options: [
        { id: 'one', text: '1' },
        { id: 'two', text: '2' },
        { id: 'three', text: '3' },
        { id: 'four', text: '4' },
      ],
      answer: 'one',
      explanation:
        'Up and left are off the grid, and down is a wall. Only the cell to the right is open. The open cell diagonally below doesn’t count.',
      chapterId: 'grid-as-graph',
    },
    {
      id: 'fill-mark',
      kind: 'true-false',
      prompt: 'Without marking cells as filled, a recursive flood fill would still finish.',
      answer: false,
      explanation:
        'Two open cells side by side are each other’s neighbours. Without a mark, each would keep calling the other, and the calls would never end.',
      chapterId: 'flood-fill',
    },
    {
      id: 'islands-number',
      kind: 'multiple-choice',
      prompt: 'How many islands are there? L is land, ~ is water, and corners don’t join.',
      context: 'L L ~ L\n~ L ~ ~\nL ~ L L',
      options: [
        { id: 'four', text: '4' },
        { id: 'three', text: '3' },
        { id: 'two', text: '2' },
        { id: 'five', text: '5' },
      ],
      answer: 'four',
      explanation:
        'One of three cells at the top left, one at the top right, one at the bottom left, and one of two cells at the bottom right. The bottom two only touch the first at corners.',
      chapterId: 'islands',
    },
    {
      id: 'islands-cost',
      kind: 'complexity',
      prompt:
        'Counting islands runs a whole flood fill for each island. How long does it take on a grid of r rows and c columns?',
      options: [
        { id: 'cells', text: 'O(r · c)' },
        { id: 'squared', text: 'O(r² · c²)' },
        { id: 'sum', text: 'O(r + c)' },
        { id: 'exponential', text: 'O(2^(r · c))' },
      ],
      answer: 'cells',
      explanation:
        'The fills share one set of seen cells, so however many there are, each cell is filled at most once. The loop reads each cell once more. Both are O(r · c).',
      chapterId: 'islands',
    },
    {
      id: 'why-first',
      kind: 'multiple-choice',
      prompt: 'Why is the distance BFS first writes in a cell always the shortest?',
      options: [
        { id: 'order', text: 'Nearer cells always leave the queue before farther ones' },
        { id: 'direction', text: 'It always moves towards the goal' },
        { id: 'update', text: 'It lowers the number if it finds a shorter way' },
        { id: 'all', text: 'It compares every route to that cell' },
      ],
      answer: 'order',
      explanation:
        'Cells join the queue in order of distance, so a cell is first reached from one of its nearest neighbours to the start. BFS doesn’t know where the goal is, and it never changes a number.',
      chapterId: 'maze',
    },
    {
      id: 'walk-back',
      kind: 'multiple-choice',
      prompt:
        'BFS wrote these distances from S. Which neighbour of the 4 is on a shortest path to it?',
      context: 'S 1 2\n# # 3\n6 5 4',
      options: [
        { id: 'three', text: 'The 3 above it' },
        { id: 'five', text: 'The 5 to its left' },
        { id: 'both', text: 'Either one' },
        { id: 'none', text: 'Neither: the path isn’t stored' },
      ],
      answer: 'three',
      explanation:
        'Walk back to a number one lower: 4, 3, 2, 1, S. The 5 was reached from the 4, so it’s further on. The numbers alone are enough to rebuild the path.',
      chapterId: 'maze',
    },
    {
      id: 'many-starts',
      kind: 'multiple-choice',
      prompt:
        'A map has 50 shops. What’s the best way to find each cell’s distance to its nearest shop?',
      options: [
        { id: 'together', text: 'One BFS, with all 50 shops in the queue at distance 0' },
        { id: 'each-shop', text: '50 searches, one from each shop' },
        { id: 'each-cell', text: 'A search from each cell until it meets a shop' },
        { id: 'dfs', text: 'One DFS that passes through every shop' },
      ],
      answer: 'together',
      explanation:
        'The shops spread out side by side, and the first to reach a cell is its nearest. It’s still one visit per cell, where a search per shop would cost 50 times as much.',
      chapterId: 'spreading',
    },
    {
      id: 'minutes',
      kind: 'multiple-choice',
      prompt:
        'A fire starts at both F cells and spreads up, down, left and right, one cell a minute. After how many minutes is every cell alight?',
      context: 'F . . . . . F',
      options: [
        { id: 'three', text: '3' },
        { id: 'six', text: '6' },
        { id: 'five', text: '5' },
        { id: 'two', text: '2' },
      ],
      answer: 'three',
      explanation:
        'The two fires close in on the middle cell, which is 3 away from both. From one end alone, it would take 6.',
      chapterId: 'spreading',
    },
    {
      id: 'mark-when',
      kind: 'multiple-choice',
      prompt: 'In a BFS on a grid, when should a cell be marked as seen?',
      options: [
        { id: 'join', text: 'When it joins the queue' },
        { id: 'leave', text: 'When it leaves the queue' },
        { id: 'neighbours', text: 'After all its neighbours have been seen' },
        { id: 'end', text: 'When the queue is empty' },
      ],
      answer: 'join',
      explanation:
        'A cell can wait in the queue while other cells find it too. If it isn’t marked yet, each of them adds it again, and the same cell is searched several times.',
      chapterId: 'template',
    },
  ],
} satisfies Quiz;
