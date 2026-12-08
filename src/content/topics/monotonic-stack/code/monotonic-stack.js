// Items wait on a stack kept in order until the item that answers them arrives.

// -1 means nothing bigger comes after it.
function nextGreater(a) {
  const answer = Array(a.length).fill(-1), stack = []; // @line next-start
  for (let i = 0; i < a.length; i++) {
    while (stack.length && a[stack.at(-1)] < a[i]) {
      answer[stack.pop()] = a[i]; // @line next-pop
    }
    stack.push(i); // @line next-push
  }
  return answer; // @line next-done
}

// 0 means no warmer day comes.
function daysUntilWarmer(t) {
  const answer = Array(t.length).fill(0), stack = []; // @line warm-start
  for (let i = 0; i < t.length; i++) {
    while (stack.length && t[stack.at(-1)] < t[i]) {
      const j = stack.pop();
      answer[j] = i - j; // @line warm-pop
    }
    stack.push(i); // @line warm-push
  }
  return answer; // @line warm-done
}

function largestRectangle(h) {
  let best = 0; const stack = []; // @line rect-start
  for (let i = 0; i <= h.length; i++) {
    const height = i < h.length ? h[i] : 0; // @line rect-end
    while (stack.length && h[stack.at(-1)] > height) {
      const top = h[stack.pop()];
      const left = stack.length ? stack.at(-1) : -1;
      best = Math.max(best, top * (i - left - 1)); // @line rect-pop
    }
    stack.push(i); // @line rect-push
  }
  return best; // @line rect-done
}
