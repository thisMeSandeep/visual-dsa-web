// Sort, then one pass, comparing each interval with what matters so far.
// An interval is a pair: {start, end}.
#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

using Interval = pair<int, int>;

// Sort by start. What matters: the last merged interval's end.
vector<Interval> merge(vector<Interval> intervals) {
    sort(intervals.begin(), intervals.end()); // @line merge-sort
    vector<Interval> merged;
    for (auto [start, end] : intervals) {
        if (!merged.empty() && start <= merged.back().second) { // @line merge-check
            merged.back().second = max(merged.back().second, end); // @line merge-grow
        } else {
            merged.push_back({start, end}); // @line merge-add
        }
    }
    return merged; // @line merge-done
}

// Already sorted, no overlaps. What matters: the new interval.
vector<Interval> insert(const vector<Interval>& intervals, int start, int end) {
    vector<Interval> result; // @line ins-start
    size_t i = 0, n = intervals.size();
    while (i < n && intervals[i].second < start) {
        result.push_back(intervals[i++]); // @line ins-before
    }
    while (i < n && intervals[i].first <= end) {
        start = min(start, intervals[i].first); // @line ins-absorb
        end = max(end, intervals[i].second); // @line ins-absorb
        i++;
    }
    result.push_back({start, end}); // @line ins-place
    while (i < n) result.push_back(intervals[i++]); // @line ins-after
    return result; // @line ins-done
}

// Starts and ends sorted apart. What matters: rooms in use now.
int minRooms(const vector<Interval>& intervals) {
    vector<int> starts, ends;
    for (auto [start, end] : intervals) {
        starts.push_back(start);
        ends.push_back(end);
    }
    sort(starts.begin(), starts.end()); // @line rooms-sort
    sort(ends.begin(), ends.end()); // @line rooms-sort
    int rooms = 0, best = 0, ended = 0;
    for (int start : starts) {
        while (ends[ended] <= start) {
            rooms--; // @line rooms-free
            ended++;
        }
        rooms++; // @line rooms-start
        best = max(best, rooms); // @line rooms-start
    }
    return best; // @line rooms-done
}

// Sort by end. What matters: when the last one kept ends.
int maxNonOverlapping(vector<Interval> intervals) {
    sort(intervals.begin(), intervals.end(), // @line keep-sort
         [](const Interval& a, const Interval& b) { return a.second < b.second; }); // @line keep-sort
    int kept = 0, lastEnd = INT_MIN;
    for (auto [start, end] : intervals) {
        if (start < lastEnd) continue; // @line keep-skip
        kept++; // @line keep-take
        lastEnd = end; // @line keep-take
    }
    return kept; // @line keep-done
}
