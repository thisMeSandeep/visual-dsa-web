// Backtracking: choose, explore, undo. One path grows and shrinks as the search goes.

// Every subset. Only items after the last one can come next, so none is made twice.
function subsets(items) {
  const answers = [];
  const path = [];
  const explore = (from) => {
    answers.push([...path]); // @line sub-save
    for (let i = from; i < items.length; i++) {
      path.push(items[i]); // @line sub-choose
      explore(i + 1); // @line sub-explore
      path.pop(); // @line sub-undo
    }
  };
  explore(0);
  return answers; // @line sub-done
}

// Every order. Any item not in the path can come next; a full path is an answer.
function permutations(items) {
  const answers = []; // @line perm-start
  const path = []; // @line perm-start
  const explore = () => {
    if (path.length === items.length) {
      answers.push([...path]); // @line perm-save
      return;
    }
    for (const item of items) {
      if (path.includes(item)) continue;
      path.push(item); // @line perm-choose
      explore();
      path.pop(); // @line perm-undo
    }
  };
  explore();
  return answers; // @line perm-done
}

// Numbers that add up to target, each used once. Too big a number ends the loop.
function combinationSum(numbers, target) {
  const sorted = [...numbers].sort((a, b) => a - b); // @line sum-start
  const answers = []; // @line sum-start
  const path = []; // @line sum-start
  const explore = (from, left) => {
    if (left === 0) {
      answers.push([...path]); // @line sum-save
      return;
    }
    for (let i = from; i < sorted.length; i++) {
      if (sorted[i] > left) break; // @line sum-cut
      path.push(sorted[i]); // @line sum-choose
      explore(i + 1, left - sorted[i]);
      path.pop(); // @line sum-undo
    }
  };
  explore(0, target);
  return answers; // @line sum-done
}

// One queen per row, none attacking another. Stops at the first answer.
function placeQueens(n) {
  const queens = []; // the column of the queen in each row // @line queen-start
  const isSafe = (row, col) =>
    queens.every((c, r) => c !== col && Math.abs(c - col) !== row - r);
  const explore = (row) => {
    if (row === n) return true; // @line queen-done
    for (let col = 0; col < n; col++) {
      if (!isSafe(row, col)) continue; // @line queen-safe
      queens.push(col); // @line queen-place
      if (explore(row + 1)) return true;
      queens.pop(); // @line queen-undo
    }
    return false; // @line queen-none
  };
  return explore(0) ? queens : null;
}
