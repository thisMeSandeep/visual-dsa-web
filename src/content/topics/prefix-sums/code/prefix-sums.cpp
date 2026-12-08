#include <unordered_map>
#include <vector>

// Running totals once, then any range sum is one subtraction.

std::vector<int> build(const std::vector<int>& a) {
  std::vector<int> prefix(a.size() + 1, 0); // @line build-start
  for (size_t i = 0; i < a.size(); i++) {
    prefix[i + 1] = prefix[i] + a[i]; // @line build-add
  }
  return prefix; // @line build-done
}

// Indices l to r, both included. prefix comes from build(a).
int rangeSum(const std::vector<int>& prefix, int l, int r) { // @line range-start
  int high = prefix[r + 1], low = prefix[l]; // @line range-look
  return high - low; // @line range-answer
}

// How many subarrays add up to k. Numbers may be negative.
int countK(const std::vector<int>& a, int k) {
  std::unordered_map<int, int> seen{{0, 1}}; // @line sumk-start
  int total = 0, count = 0;
  for (int x : a) {
    total += x;
    auto match = seen.find(total - k);
    if (match != seen.end()) count += match->second; // @line sumk-look
    seen[total]++; // @line sumk-store
  }
  return count; // @line sumk-done
}
