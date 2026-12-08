// Running totals once, then any range sum is one subtraction.

function build(a) {
  const prefix = [0]; // @line build-start
  for (let i = 0; i < a.length; i++) {
    prefix.push(prefix[i] + a[i]); // @line build-add
  }
  return prefix; // @line build-done
}

// Indices l to r, both included. prefix comes from build(a).
function rangeSum(prefix, l, r) { // @line range-start
  const high = prefix[r + 1], low = prefix[l]; // @line range-look
  return high - low; // @line range-answer
}

// How many subarrays add up to k. Numbers may be negative.
function countK(a, k) {
  const seen = new Map([[0, 1]]); // @line sumk-start
  let total = 0, count = 0;
  for (const x of a) {
    total += x;
    count += seen.get(total - k) ?? 0; // @line sumk-look
    seen.set(total, (seen.get(total) ?? 0) + 1); // @line sumk-store
  }
  return count; // @line sumk-done
}
