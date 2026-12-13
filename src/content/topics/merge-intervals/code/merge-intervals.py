# Sort, then one pass, comparing each interval with what matters so far.
# An interval is a pair: (start, end).


# Sort by start. What matters: the last merged interval's end.
def merge(intervals):
    merged = []
    for start, end in sorted(intervals):  # @line merge-sort
        if merged and start <= merged[-1][1]:  # @line merge-check
            merged[-1][1] = max(merged[-1][1], end)  # @line merge-grow
        else:
            merged.append([start, end])  # @line merge-add
    return merged  # @line merge-done


# Already sorted, no overlaps. What matters: the new interval.
def insert(intervals, start, end):
    result, i, n = [], 0, len(intervals)  # @line ins-start
    while i < n and intervals[i][1] < start:
        result.append(intervals[i])  # @line ins-before
        i += 1
    while i < n and intervals[i][0] <= end:
        start = min(start, intervals[i][0])  # @line ins-absorb
        end = max(end, intervals[i][1])  # @line ins-absorb
        i += 1
    result.append([start, end])  # @line ins-place
    result.extend(intervals[i:])  # @line ins-after
    return result  # @line ins-done


# Starts and ends sorted apart. What matters: rooms in use now.
def min_rooms(intervals):
    starts = sorted(start for start, _ in intervals)  # @line rooms-sort
    ends = sorted(end for _, end in intervals)  # @line rooms-sort
    rooms = best = ended = 0
    for start in starts:
        while ends[ended] <= start:
            rooms -= 1  # @line rooms-free
            ended += 1
        rooms += 1  # @line rooms-start
        best = max(best, rooms)  # @line rooms-start
    return best  # @line rooms-done


# Sort by end. What matters: when the last one kept ends.
def max_non_overlapping(intervals):
    kept, last_end = 0, float("-inf")
    for start, end in sorted(intervals, key=lambda pair: pair[1]):  # @line keep-sort
        if start < last_end:
            continue  # @line keep-skip
        kept += 1  # @line keep-take
        last_end = end  # @line keep-take
    return kept  # @line keep-done
