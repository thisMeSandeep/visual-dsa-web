// Sort, then one pass, comparing each interval with what matters so far.
// An interval is a pair: [start, end].

// Sort by start. What matters: the last merged interval's end.
function merge(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]); // @line merge-sort
  const merged = [];
  for (const [start, end] of sorted) {
    const last = merged.at(-1);
    if (last && start <= last[1]) { // @line merge-check
      last[1] = Math.max(last[1], end); // @line merge-grow
    } else {
      merged.push([start, end]); // @line merge-add
    }
  }
  return merged; // @line merge-done
}

// Already sorted, no overlaps. What matters: the new interval.
function insert(intervals, [start, end]) {
  const result = []; // @line ins-start
  let i = 0;
  while (i < intervals.length && intervals[i][1] < start) {
    result.push(intervals[i++]); // @line ins-before
  }
  while (i < intervals.length && intervals[i][0] <= end) {
    start = Math.min(start, intervals[i][0]); // @line ins-absorb
    end = Math.max(end, intervals[i][1]); // @line ins-absorb
    i++;
  }
  result.push([start, end]); // @line ins-place
  while (i < intervals.length) result.push(intervals[i++]); // @line ins-after
  return result; // @line ins-done
}

// Starts and ends sorted apart. What matters: rooms in use now.
function minRooms(intervals) {
  const starts = intervals.map(([start]) => start).sort((a, b) => a - b); // @line rooms-sort
  const ends = intervals.map(([, end]) => end).sort((a, b) => a - b); // @line rooms-sort
  let [rooms, best, ended] = [0, 0, 0];
  for (const start of starts) {
    while (ends[ended] <= start) {
      rooms--; // @line rooms-free
      ended++;
    }
    rooms++; // @line rooms-start
    best = Math.max(best, rooms); // @line rooms-start
  }
  return best; // @line rooms-done
}

// Sort by end. What matters: when the last one kept ends.
function maxNonOverlapping(intervals) {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]); // @line keep-sort
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of sorted) {
    if (start < lastEnd) continue; // @line keep-skip
    kept++; // @line keep-take
    lastEnd = end; // @line keep-take
  }
  return kept; // @line keep-done
}
