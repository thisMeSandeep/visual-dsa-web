#include <algorithm>
#include <map>
#include <string>
#include <vector>

// Dynamic programming: work out each smaller problem once, write it in a table, build up from there.

// Climbing stairs, 1 or 2 at a time. Plain recursion: the same calls again and again.
long ways(int n) {
  if (n <= 1) return 1; // @line naive-base
  return ways(n - 1) + ways(n - 2); // @line naive-call
}

// Top down: the same recursion, with a memo of answers already worked out.
long waysMemo(int n, std::map<int, long>& memo) {
  if (memo.count(n)) return memo[n]; // @line memo-hit
  if (n <= 1) return memo[n] = 1; // @line memo-base
  long x = waysMemo(n - 1, memo), y = waysMemo(n - 2, memo); // @line memo-call
  return memo[n] = x + y; // @line memo-fill
}

// Bottom up: fill the table from the base cases.
long waysTable(int n) {
  std::vector<long> table(std::max(n + 1, 2));
  table[0] = 1; table[1] = 1; // @line table-base
  for (int i = 2; i <= n; i++) {
    table[i] = table[i - 1] + table[i - 2]; // @line table-fill
  }
  return table[n]; // @line table-done
}

struct Item { int weight, value; };
using Table = std::vector<std::vector<int>>;

// 0/1 knapsack: best[i][c] is the best value from the first i items with capacity c.
// The answer is best[items.size()][W].
Table knapsack(const std::vector<Item>& items, int W) {
  Table best(items.size() + 1, std::vector<int>(W + 1, 0)); // row 0 is all 0 // @line ks-start
  for (size_t i = 1; i <= items.size(); i++) {
    auto [w, v] = items[i - 1];
    for (int c = 0; c <= W; c++) {
      if (w > c) best[i][c] = best[i - 1][c]; // @line ks-heavy
      else best[i][c] = std::max(best[i - 1][c], v + best[i - 1][c - w]); // @line ks-best
    }
  }
  return best; // @line ks-answer
}

// Reads the chosen items back from a filled table, last item first.
std::vector<Item> pickItems(const std::vector<Item>& items, const Table& best, int W) {
  std::vector<Item> taken;
  int c = W;
  for (size_t i = items.size(); i >= 1; i--) {
    if (best[i][c] == best[i - 1][c]) continue; // @line ks-not
    taken.insert(taken.begin(), items[i - 1]); c -= items[i - 1].weight; // @line ks-took
  }
  return taken; // @line ks-picked
}

// Longest common subsequence: len[i][j] is the answer for a's first i and b's first j letters.
Table lcs(const std::string& a, const std::string& b) {
  Table len(a.size() + 1, std::vector<int>(b.size() + 1, 0)); // row and column 0 are all 0 // @line lcs-start
  for (size_t i = 1; i <= a.size(); i++) {
    for (size_t j = 1; j <= b.size(); j++) {
      if (a[i - 1] == b[j - 1]) len[i][j] = len[i - 1][j - 1] + 1; // @line lcs-match
      else len[i][j] = std::max(len[i - 1][j], len[i][j - 1]); // @line lcs-differ
    }
  }
  return len; // the answer is len[a.size()][b.size()] // @line lcs-answer
}

// Reads one longest common subsequence back from a filled table.
std::string readLcs(const std::string& a, const std::string& b, const Table& len) {
  size_t i = a.size(), j = b.size();
  std::string word;
  while (i > 0 && j > 0) {
    if (a[i - 1] == b[j - 1]) { word.insert(word.begin(), a[i - 1]); i--; j--; } // @line lcs-back-match
    else if (len[i - 1][j] >= len[i][j - 1]) i--; // @line lcs-back-move
    else j--; // @line lcs-back-move
  }
  return word; // @line lcs-word
}
