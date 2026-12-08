// Modified binary search: each check still rules out half of what's left.
#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

int searchRotated(const vector<int>& a, int target) {
  int low = 0, high = (int)a.size() - 1; // @line rot-init
  while (low <= high) {
    int mid = (low + high) / 2; // @line rot-mid
    if (a[mid] == target) return mid; // @line rot-found
    if (a[low] <= a[mid]) { // @line rot-left-sorted
      if (a[low] <= target && target < a[mid]) high = mid - 1; // @line rot-left-in
      else low = mid + 1; // @line rot-left-out
    } else { // @line rot-right-sorted
      if (a[mid] < target && target <= a[high]) low = mid + 1; // @line rot-right-in
      else high = mid - 1; // @line rot-right-out
    }
  }
  return -1; // @line rot-not-found
}

int findPeak(const vector<int>& a) {
  int low = 0, high = (int)a.size() - 1; // @line peak-init
  while (low < high) {
    int mid = (low + high) / 2; // @line peak-mid
    if (a[mid] < a[mid + 1]) low = mid + 1; // @line peak-right
    else high = mid; // @line peak-left
  }
  return low; // @line peak-done
}

int daysNeeded(const vector<int>& weights, int capacity) {
  int days = 1, load = 0;
  for (int w : weights) {
    if (load + w > capacity) { days++; load = 0; }
    load += w;
  }
  return days;
}

int shipWithinDays(const vector<int>& weights, int days) {
  int low = *max_element(weights.begin(), weights.end()); // @line cap-init
  int high = accumulate(weights.begin(), weights.end(), 0);
  while (low < high) {
    int mid = (low + high) / 2; // @line cap-mid
    if (daysNeeded(weights, mid) <= days) { // @line cap-check
      high = mid; // @line cap-works
    } else {
      low = mid + 1; // @line cap-fails
    }
  }
  return low; // @line cap-done
}
