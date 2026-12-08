#include <optional>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

// Remember what you've seen in a map, so each question is one lookup.

// a is in any order.
std::optional<std::pair<int, int>> pairSum(const std::vector<int>& a, int target) {
  std::unordered_map<int, int> seen; // @line pair-start
  for (int i = 0; i < static_cast<int>(a.size()); i++) {
    auto match = seen.find(target - a[i]);
    if (match != seen.end()) return std::make_pair(match->second, i); // @line pair-found
    seen[a[i]] = i; // @line pair-store
  }
  return std::nullopt; // @line pair-none
}

std::unordered_map<char, int> count(const std::string& word) {
  std::unordered_map<char, int> counts; // @line count-start
  for (char letter : word) {
    counts[letter]++; // @line count-add
  }
  return counts;
}

bool anagram(const std::string& a, const std::string& b) {
  if (a.size() != b.size()) return false; // @line anagram-lengths
  auto counts = count(a);
  for (char letter : b) {
    if (counts[letter] == 0) return false; // @line anagram-missing
    counts[letter]--; // @line anagram-take
  }
  return true; // @line anagram-done
}

int firstUnique(const std::string& word) {
  auto counts = count(word);
  for (int i = 0; i < static_cast<int>(word.size()); i++) {
    if (counts[word[i]] == 1) { // @line unique-check
      return i; // @line unique-found
    }
  }
  return -1; // @line unique-none
}
