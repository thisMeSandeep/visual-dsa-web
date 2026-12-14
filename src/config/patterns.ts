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
  modifiedBinarySearch: {
    /**
     * Ship within d days. The candidate capacities run from the heaviest weight to the total, one
     * cell each, so weights stay small and few; a set with more candidates than an array draws
     * (config.engine.maxItems) is refused on the canvas.
     */
    weightRange: { min: 1, max: 9 },
    maxWeights: 6,
    dayRange: { min: 1, max: 6 },
    /** Random weights: this many, this light, redrawn until their candidates fit. */
    randomWeights: { count: 5, range: { min: 1, max: 4 } },
  },
  topK: {
    /** k when content gives none. */
    defaultK: 3,
    /** The sandbox's k slider. The heap of k is drawn as a tree, so k stays small. */
    kRange: { min: 1, max: 5 },
    /** Merge k sorted lists: each list is a row under the heap, so only a few of them. */
    maxLists: 4,
    /** Random numbers for k most frequent: few different ones, so they repeat. */
    randomRepeats: { count: 10, range: { min: 1, max: 6 } },
  },
  treeDfs: {
    /**
     * Target sums a learner can type for path sum. A path in the tallest tree the sandbox can
     * grow (config.engine.maxItems nodes, filled level by level) is 4 nodes of up to 99.
     */
    targetRange: { min: 0, max: 400 },
  },
  intervals: {
    /**
     * Where an interval can start and end. The number line fits a phone, so one step along it must
     * stay wide enough to see.
     */
    range: { min: 0, max: 20 },
    /** Most intervals: each has a lane of its own, above one more lane per room. */
    maxIntervals: 6,
    /** Random intervals: this many, each this long, so some overlap and some don't. */
    random: { count: 5, length: { min: 1, max: 5 } },
  },
  grid: {
    /**
     * A grid's size. At most this many columns, so a cell stays big enough to tap on a phone; at
     * least this many, because the queue under the grid is as wide as the grid.
     */
    rows: { min: 1, max: 6 },
    cols: { min: 4, max: 7 },
  },
  backtracking: {
    /**
     * Most letters for subsets: 4 make 16 subsets, a tree 8 boxes wide. Orders grow faster: 3
     * letters make a tree 6 wide, and 4 would make one 24 wide, too small to read on a phone.
     */
    maxLetters: 4,
    maxOrderedLetters: 3,
    /** Numbers to pick from for a target sum. Each box shows the numbers in its path. */
    numbers: { max: 4, range: { min: 1, max: 20 } },
    /** Random numbers: small ones, so a few of them reach the target. */
    randomRange: { min: 1, max: 9 },
    /** The N-Queens board's side. 2 and 3 have no answer; 6 takes the most undoing. */
    board: { min: 1, max: 7 },
  },
  unionFind: {
    /** Items in the step-by-step forest: they start side by side, so they must fit a phone. */
    maxItems: 8,
    /** Levels under the leaders to keep room for, so joining two groups doesn't resize it. */
    levelRoom: 2,
  },
} as const;
