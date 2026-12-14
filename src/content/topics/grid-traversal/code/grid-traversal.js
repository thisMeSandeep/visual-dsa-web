// A grid is a graph: from each cell, look at the four beside it, and mark what you reach.
// A cell is [row, col]. "." is open and "#" is blocked.

const DIRECTIONS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // @line near-dirs
const key = ([row, col]) => `${row},${col}`; // sets and maps compare arrays by identity

// The open cells beside this one. Every problem below uses it.
function neighbours(grid, [row, col]) {
  const result = [];
  for (const [dr, dc] of DIRECTIONS) {
    const [r, c] = [row + dr, col + dc];
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) continue; // @line near-off
    if (grid[r][c] === '#') continue; // @line near-blocked
    result.push([r, c]); // @line near-add
  }
  return result; // @line near-done
}

// Flood fill: depth-first. What it needs: the cells seen so far.
function fill(grid, cell, seen) {
  seen.add(key(cell)); // @line fill-mark
  for (const next of neighbours(grid, cell)) {
    if (!seen.has(key(next))) fill(grid, next, seen); // @line fill-next
  }
  return seen; // @line fill-back
}

// Count islands: a new fill for each piece of land not seen yet.
function countIslands(grid) {
  const seen = new Set(); // @line isl-start
  let islands = 0; // @line isl-start
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (grid[row][col] === '#' || seen.has(key([row, col]))) continue; // @line isl-skip
      islands++; // @line isl-new
      fill(grid, [row, col], seen); // @line isl-fill
    }
  }
  return islands; // @line isl-done
}

// Fewest steps: breadth-first. What it needs: each cell's distance.
function shortestPath(grid, start, goal) {
  const distance = new Map([[key(start), 0]]); // @line maze-start
  const queue = [start]; // @line maze-start
  while (queue.length > 0) {
    const cell = queue.shift(); // @line maze-take
    const steps = distance.get(key(cell));
    if (key(cell) === key(goal)) return steps; // @line maze-found
    for (const next of neighbours(grid, cell)) {
      if (distance.has(key(next))) continue;
      distance.set(key(next), steps + 1); // @line maze-add
      queue.push(next); // @line maze-add
    }
  }
  return -1; // @line maze-none
}

// Spreading: breadth-first from every start at once, a minute per round.
function minutesToSpread(grid, starts) {
  const seen = new Set(starts.map(key)); // @line spread-start
  let queue = starts; // @line spread-start
  let minutes = 0;
  while (queue.length > 0) {
    const reached = [];
    for (const cell of queue) {
      for (const next of neighbours(grid, cell)) {
        if (seen.has(key(next))) continue;
        seen.add(key(next)); // @line spread-add
        reached.push(next); // @line spread-add
      }
    }
    if (reached.length > 0) minutes++; // @line spread-add
    queue = reached;
  }
  const open = grid.flatMap((row) => [...row]).filter((cell) => cell === '.').length;
  return seen.size === open ? minutes : -1; // @line spread-done
}
