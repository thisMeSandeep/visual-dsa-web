/** The interview patterns (docs/patterns.md): their defaults and the sandbox's limits. */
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
  prefixSums: {
    /**
     * Numbers a learner can type. Negatives are allowed, because they are why subarrays summing
     * to k need prefix sums rather than a sliding window. With `maxItems`, every running total
     * stays within three characters (−90 to 990), so it fits a cell.
     */
    valueRange: { min: -9, max: 99 },
    maxItems: 10,
    /** Random numbers: small, some negative, so totals repeat and subarrays sum to k. */
    randomRange: { min: -5, max: 9 },
  },
  listReversal: {
    /** The sandbox's k slider for reversing in groups of k: 1 would change nothing. */
    groupSize: { min: 2, max: 4 },
  },
} as const;
