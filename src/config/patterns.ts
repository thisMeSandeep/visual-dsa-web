/** The interview patterns (docs/patterns.md): two pointers, sliding window, hash map lookups. */
export const patterns = {
  /** The fixed window's size when content gives none. Kept to 1…the number of items. */
  defaultWindow: 3,
  hashMap: {
    /**
     * Longest word for first unique character: one slot per letter, and a count table beside
     * the array with up to this many keys, so it must fit a phone.
     */
    maxWordLength: 9,
  },
} as const;
