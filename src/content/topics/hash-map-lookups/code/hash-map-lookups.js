// Remember what you've seen in a map, so each question is one lookup.

// a is in any order.
function pairSum(a, target) {
  const seen = new Map(); // @line pair-start
  for (let i = 0; i < a.length; i++) {
    if (seen.has(target - a[i])) return [seen.get(target - a[i]), i]; // @line pair-found
    seen.set(a[i], i); // @line pair-store
  }
  return null; // @line pair-none
}

function count(word) {
  const counts = new Map(); // @line count-start
  for (const letter of word) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1); // @line count-add
  }
  return counts;
}

function anagram(a, b) {
  if (a.length !== b.length) return false; // @line anagram-lengths
  const counts = count(a);
  for (const letter of b) {
    if (!counts.get(letter)) return false; // @line anagram-missing
    counts.set(letter, counts.get(letter) - 1); // @line anagram-take
  }
  return true; // @line anagram-done
}

function firstUnique(word) {
  const counts = count(word);
  for (let i = 0; i < word.length; i++) {
    if (counts.get(word[i]) === 1) { // @line unique-check
      return i; // @line unique-found
    }
  }
  return -1; // @line unique-none
}
