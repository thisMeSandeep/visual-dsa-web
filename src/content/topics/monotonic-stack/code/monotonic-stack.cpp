#include <algorithm>
#include <stack>
#include <vector>

// Items wait on a stack kept in order until the item that answers them arrives.

// -1 means nothing bigger comes after it.
std::vector<int> nextGreater(const std::vector<int>& a) {
  std::vector<int> answer(a.size(), -1); std::stack<int> s; // @line next-start
  for (int i = 0; i < static_cast<int>(a.size()); i++) {
    while (!s.empty() && a[s.top()] < a[i]) {
      answer[s.top()] = a[i]; s.pop(); // @line next-pop
    }
    s.push(i); // @line next-push
  }
  return answer; // @line next-done
}

// 0 means no warmer day comes.
std::vector<int> daysUntilWarmer(const std::vector<int>& t) {
  std::vector<int> answer(t.size(), 0); std::stack<int> s; // @line warm-start
  for (int i = 0; i < static_cast<int>(t.size()); i++) {
    while (!s.empty() && t[s.top()] < t[i]) {
      int j = s.top(); s.pop();
      answer[j] = i - j; // @line warm-pop
    }
    s.push(i); // @line warm-push
  }
  return answer; // @line warm-done
}

int largestRectangle(const std::vector<int>& h) {
  int best = 0, n = static_cast<int>(h.size()); std::stack<int> s; // @line rect-start
  for (int i = 0; i <= n; i++) {
    int height = i < n ? h[i] : 0; // @line rect-end
    while (!s.empty() && h[s.top()] > height) {
      int top = h[s.top()]; s.pop();
      int left = s.empty() ? -1 : s.top();
      best = std::max(best, top * (i - left - 1)); // @line rect-pop
    }
    s.push(i); // @line rect-push
  }
  return best; // @line rect-done
}
