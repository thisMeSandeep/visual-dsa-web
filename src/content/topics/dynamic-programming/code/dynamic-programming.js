// Dynamic programming: work out each smaller problem once, write it in a table, build up from there.

// Climbing stairs, 1 or 2 at a time. Plain recursion: the same calls again and again.
function ways(n) {
  if (n <= 1) return 1; // @line naive-base
  return ways(n - 1) + ways(n - 2); // @line naive-call
}

// Top down: the same recursion, with a memo of answers already worked out.
function waysMemo(n, memo = new Map()) {
  if (memo.has(n)) return memo.get(n); // @line memo-hit
  if (n <= 1) return memo.set(n, 1).get(n); // @line memo-base
  const x = waysMemo(n - 1, memo), y = waysMemo(n - 2, memo); // @line memo-call
  memo.set(n, x + y); // @line memo-fill
  return memo.get(n);
}

// Bottom up: fill the table from the base cases.
function waysTable(n) {
  const table = [1, 1]; // @line table-base
  for (let i = 2; i <= n; i++) {
    table[i] = table[i - 1] + table[i - 2]; // @line table-fill
  }
  return table[n]; // @line table-done
}

// 0/1 knapsack: best[i][c] is the best value from the first i items with capacity c.
function knapsack(items, W) {
  const best = items.map(() => []);
  best.unshift(new Array(W + 1).fill(0)); // @line ks-start
  items.forEach(({ weight: w, value: v }, k) => {
    const i = k + 1;
    for (let c = 0; c <= W; c++) {
      if (w > c) best[i][c] = best[i - 1][c]; // @line ks-heavy
      else best[i][c] = Math.max(best[i - 1][c], v + best[i - 1][c - w]); // @line ks-best
    }
  });
  return best; // the answer is best[items.length][W] // @line ks-answer
}

// Reads the chosen items back from a filled table, last item first.
function pickItems(items, best, W) {
  const taken = [];
  let c = W;
  for (let i = items.length; i >= 1; i--) {
    if (best[i][c] === best[i - 1][c]) continue; // @line ks-not
    taken.unshift(items[i - 1]); c -= items[i - 1].weight; // @line ks-took
  }
  return taken; // @line ks-picked
}

// Longest common subsequence: len[i][j] is the answer for a's first i and b's first j letters.
function lcs(a, b) {
  const len = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0)); // @line lcs-start
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) len[i][j] = len[i - 1][j - 1] + 1; // @line lcs-match
      else len[i][j] = Math.max(len[i - 1][j], len[i][j - 1]); // @line lcs-differ
    }
  }
  return len; // the answer is len[a.length][b.length] // @line lcs-answer
}

// Reads one longest common subsequence back from a filled table.
function readLcs(a, b, len) {
  let i = a.length, j = b.length, word = '';
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { word = a[i - 1] + word; i--; j--; } // @line lcs-back-match
    else if (len[i - 1][j] >= len[i][j - 1]) i--; // @line lcs-back-move
    else j--; // @line lcs-back-move
  }
  return word; // @line lcs-word
}
