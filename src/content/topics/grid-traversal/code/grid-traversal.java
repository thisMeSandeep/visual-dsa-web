import java.util.*;

// A grid is a graph: from each cell, look at the four beside it, and mark what you reach.
// '.' is open and '#' is blocked.
class GridTraversal {
    record Cell(int row, int col) {}

    static final int[][] DIRECTIONS = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}}; // @line near-dirs

    // The open cells beside this one. Every problem below uses it.
    static List<Cell> neighbours(char[][] grid, Cell cell) {
        List<Cell> result = new ArrayList<>();
        for (int[] d : DIRECTIONS) {
            int r = cell.row() + d[0], c = cell.col() + d[1];
            if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) continue; // @line near-off
            if (grid[r][c] == '#') continue; // @line near-blocked
            result.add(new Cell(r, c)); // @line near-add
        }
        return result; // @line near-done
    }

    // Flood fill: depth-first. What it needs: the cells seen so far.
    static Set<Cell> fill(char[][] grid, Cell cell, Set<Cell> seen) {
        seen.add(cell); // @line fill-mark
        for (Cell next : neighbours(grid, cell)) {
            if (!seen.contains(next)) fill(grid, next, seen); // @line fill-next
        }
        return seen; // @line fill-back
    }

    // Count islands: a new fill for each piece of land not seen yet.
    static int countIslands(char[][] grid) {
        Set<Cell> seen = new HashSet<>(); // @line isl-start
        int islands = 0; // @line isl-start
        for (int row = 0; row < grid.length; row++) {
            for (int col = 0; col < grid[0].length; col++) {
                Cell cell = new Cell(row, col);
                if (grid[row][col] == '#' || seen.contains(cell)) continue; // @line isl-skip
                islands++; // @line isl-new
                fill(grid, cell, seen); // @line isl-fill
            }
        }
        return islands; // @line isl-done
    }

    // Fewest steps: breadth-first. What it needs: each cell's distance.
    static int shortestPath(char[][] grid, Cell start, Cell goal) {
        Map<Cell, Integer> distance = new HashMap<>(Map.of(start, 0)); // @line maze-start
        Queue<Cell> queue = new ArrayDeque<>(List.of(start)); // @line maze-start
        while (!queue.isEmpty()) {
            Cell cell = queue.remove(); // @line maze-take
            if (cell.equals(goal)) return distance.get(cell); // @line maze-found
            for (Cell next : neighbours(grid, cell)) {
                if (distance.containsKey(next)) continue;
                distance.put(next, distance.get(cell) + 1); // @line maze-add
                queue.add(next); // @line maze-add
            }
        }
        return -1; // @line maze-none
    }

    // Spreading: breadth-first from every start at once, a minute per round.
    static int minutesToSpread(char[][] grid, List<Cell> starts) {
        Set<Cell> seen = new HashSet<>(starts); // @line spread-start
        List<Cell> queue = starts; // @line spread-start
        int minutes = 0;
        while (!queue.isEmpty()) {
            List<Cell> reached = new ArrayList<>();
            for (Cell cell : queue) {
                for (Cell next : neighbours(grid, cell)) {
                    if (seen.add(next)) reached.add(next); // @line spread-add
                }
            }
            if (!reached.isEmpty()) minutes++; // @line spread-add
            queue = reached;
        }
        int open = 0;
        for (char[] row : grid) for (char cell : row) if (cell == '.') open++;
        return seen.size() == open ? minutes : -1; // @line spread-done
    }
}
