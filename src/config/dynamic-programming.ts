/** Dynamic programming (ALGORITHM-CATALOG A12): how big each problem's table may get. */
export const dynamicProgramming = {
  stairs: {
    /**
     * Most stairs: the table has n + 1 columns. The plain recursion makes about 1.6ⁿ calls, one
     * step each, so 10 (177 calls) is also about as long as that trace should get.
     */
    maxN: 10,
  },
  knapsack: {
    /** Most capacity: the table has capacity + 1 columns. */
    maxCapacity: 8,
    /** Most items: the table has items + 1 rows. */
    maxItems: 5,
  },
  lcs: {
    /** Longest word on either side: the table has length + 1 rows and columns. */
    maxLength: 7,
  },
} as const;
