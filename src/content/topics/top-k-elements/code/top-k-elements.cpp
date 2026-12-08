// Top k: a min-heap that never holds more than k. Its root is the one to beat.
#include <map>
#include <optional>
#include <queue>
#include <tuple>
#include <vector>
using namespace std;

template <typename T>
using MinHeap = priority_queue<T, vector<T>, greater<T>>;

MinHeap<int> kLargest(const vector<int>& nums, int k) {
    MinHeap<int> heap; // @line k-init
    for (int x : nums) {
        if ((int)heap.size() < k) {
            heap.push(x); // @line k-push
        } else if (x > heap.top()) { // @line k-compare
            heap.pop(); heap.push(x); // @line k-replace
        }
    }
    return heap; // @line k-done
}

optional<int> kthLargest(const vector<int>& nums, int k) {
    MinHeap<int> heap = kLargest(nums, k);
    return (int)heap.size() == k ? optional(heap.top()) : nullopt; // @line k-kth
}

vector<int> kMostFrequent(const vector<int>& nums, int k) {
    map<int, int> counts; // @line f-init
    for (int x : nums) {
        counts[x]++; // @line f-count
    }
    MinHeap<pair<int, int>> heap; // (count, number): ordered by count // @line f-heap
    for (auto [x, c] : counts) {
        if ((int)heap.size() < k) {
            heap.push({c, x}); // @line f-push
        } else if (c > heap.top().first) { // @line f-compare
            heap.pop(); heap.push({c, x}); // @line f-replace
        }
    }
    vector<int> out;
    for (; !heap.empty(); heap.pop()) out.push_back(heap.top().second); // @line f-done
    return out;
}

vector<int> mergeKSorted(const vector<vector<int>>& lists) {
    MinHeap<tuple<int, int, int>> heap; // (value, list, index) // @line m-init
    for (int i = 0; i < (int)lists.size(); i++) {
        if (!lists[i].empty()) heap.push({lists[i][0], i, 0}); // @line m-push
    }
    vector<int> out;
    while (!heap.empty()) {
        auto [value, i, j] = heap.top();
        out.push_back(value); // @line m-take
        if (j + 1 < (int)lists[i].size()) {
            heap.pop(); heap.push({lists[i][j + 1], i, j + 1}); // @line m-next
        } else {
            heap.pop(); // @line m-pop
        }
    }
    return out; // @line m-done
}
