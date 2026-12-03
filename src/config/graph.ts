/** Graphs (ALGORITHM-CATALOG §7) and the graph editor (F-604). */
export const graph = {
  /** Most nodes a graph can have: 5–8 fit a phone comfortably, 10 still fit. */
  maxNodes: 10,
  /**
   * Nodes are placed on a board from 0 to 1 each way. A new or moved node must be at least this
   * far from every other, so circles never overlap.
   */
  minNodeGap: 0.14,
  /**
   * Edge weights learners can set. Negative ones are allowed so Dijkstra can be shown going wrong
   * on them (and Bellman-Ford, later, getting them right).
   */
  weightRange: { min: -9, max: 99 },
  /** Weight a new edge starts with. */
  defaultWeight: 1,
  /** Node names, given in this order (the first one not in use). */
  labels: 'ABCDEFGHIJ',
} as const;
