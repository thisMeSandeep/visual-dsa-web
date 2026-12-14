// A grid is a graph: from each cell, look at the four beside it, and mark what you reach.
// A cell is {row, col}. '.' is open and '#' is blocked.
#include <map>
#include <queue>
#include <set>
#include <string>
#include <vector>
using namespace std;

using Grid = vector<string>;
using Cell = pair<int, int>;

const vector<Cell> DIRECTIONS = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}}; // @line near-dirs

// The open cells beside this one. Every problem below uses it.
vector<Cell> neighbours(const Grid& grid, Cell cell) {
    int rows = grid.size(), cols = grid[0].size();
    vector<Cell> result;
    for (auto [dr, dc] : DIRECTIONS) {
        int r = cell.first + dr, c = cell.second + dc;
        if (r < 0 || r >= rows || c < 0 || c >= cols) continue; // @line near-off
        if (grid[r][c] == '#') continue; // @line near-blocked
        result.push_back({r, c}); // @line near-add
    }
    return result; // @line near-done
}

// Flood fill: depth-first. What it needs: the cells seen so far.
set<Cell>& fill(const Grid& grid, Cell cell, set<Cell>& seen) {
    seen.insert(cell); // @line fill-mark
    for (Cell next : neighbours(grid, cell)) {
        if (!seen.count(next)) fill(grid, next, seen); // @line fill-next
    }
    return seen; // @line fill-back
}

// Count islands: a new fill for each piece of land not seen yet.
int countIslands(const Grid& grid) {
    set<Cell> seen; // @line isl-start
    int islands = 0; // @line isl-start
    for (int row = 0; row < (int)grid.size(); row++) {
        for (int col = 0; col < (int)grid[0].size(); col++) {
            if (grid[row][col] == '#' || seen.count({row, col})) continue; // @line isl-skip
            islands++; // @line isl-new
            fill(grid, {row, col}, seen); // @line isl-fill
        }
    }
    return islands; // @line isl-done
}

// Fewest steps: breadth-first. What it needs: each cell's distance.
int shortestPath(const Grid& grid, Cell start, Cell goal) {
    map<Cell, int> distance = {{start, 0}}; // @line maze-start
    queue<Cell> waiting({start}); // @line maze-start
    while (!waiting.empty()) {
        Cell cell = waiting.front(); // @line maze-take
        waiting.pop(); // @line maze-take
        if (cell == goal) return distance[cell]; // @line maze-found
        for (Cell next : neighbours(grid, cell)) {
            if (distance.count(next)) continue;
            distance[next] = distance[cell] + 1; // @line maze-add
            waiting.push(next); // @line maze-add
        }
    }
    return -1; // @line maze-none
}

// Spreading: breadth-first from every start at once, a minute per round.
int minutesToSpread(const Grid& grid, const vector<Cell>& starts) {
    set<Cell> seen(starts.begin(), starts.end()); // @line spread-start
    vector<Cell> waiting = starts; // @line spread-start
    int minutes = 0;
    while (!waiting.empty()) {
        vector<Cell> reached;
        for (Cell cell : waiting) {
            for (Cell next : neighbours(grid, cell)) {
                if (seen.insert(next).second) reached.push_back(next); // @line spread-add
            }
        }
        if (!reached.empty()) minutes++; // @line spread-add
        waiting = reached;
    }
    size_t open = 0;
    for (const string& row : grid) for (char cell : row) open += cell == '.';
    return seen.size() == open ? minutes : -1; // @line spread-done
}
