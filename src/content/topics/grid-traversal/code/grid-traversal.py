from collections import deque

# A grid is a graph: from each cell, look at the four beside it, and mark what you reach.
# A cell is (row, col). "." is open and "#" is blocked.

DIRECTIONS = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # @line near-dirs


# The open cells beside this one. Every problem below uses it.
def neighbours(grid, cell):
    result = []
    for dr, dc in DIRECTIONS:
        row, col = cell[0] + dr, cell[1] + dc
        if not (0 <= row < len(grid) and 0 <= col < len(grid[0])):
            continue  # @line near-off
        if grid[row][col] == "#":
            continue  # @line near-blocked
        result.append((row, col))  # @line near-add
    return result  # @line near-done


# Flood fill: depth-first. What it needs: the cells seen so far.
def fill(grid, cell, seen):
    seen.add(cell)  # @line fill-mark
    for near in neighbours(grid, cell):
        if near not in seen:
            fill(grid, near, seen)  # @line fill-next
    return seen  # @line fill-back


# Count islands: a new fill for each piece of land not seen yet.
def count_islands(grid):
    seen, islands = set(), 0  # @line isl-start
    for row in range(len(grid)):
        for col in range(len(grid[0])):
            if grid[row][col] == "#" or (row, col) in seen:
                continue  # @line isl-skip
            islands += 1  # @line isl-new
            fill(grid, (row, col), seen)  # @line isl-fill
    return islands  # @line isl-done


# Fewest steps: breadth-first. What it needs: each cell's distance.
def shortest_path(grid, start, goal):
    distance = {start: 0}  # @line maze-start
    queue = deque([start])  # @line maze-start
    while queue:
        cell = queue.popleft()  # @line maze-take
        if cell == goal:
            return distance[cell]  # @line maze-found
        for near in neighbours(grid, cell):
            if near not in distance:
                distance[near] = distance[cell] + 1  # @line maze-add
                queue.append(near)  # @line maze-add
    return -1  # @line maze-none


# Spreading: breadth-first from every start at once, a minute per round.
def minutes_to_spread(grid, starts):
    seen, minutes = set(starts), 0  # @line spread-start
    queue = list(starts)  # @line spread-start
    while queue:
        reached = []
        for cell in queue:
            for near in neighbours(grid, cell):
                if near not in seen:
                    seen.add(near)  # @line spread-add
                    reached.append(near)  # @line spread-add
        if reached:
            minutes += 1  # @line spread-add
        queue = reached
    open_cells = sum(row.count(".") for row in grid)
    return minutes if len(seen) == open_cells else -1  # @line spread-done
