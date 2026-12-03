/** Home (F-101): the hero's bubble sort, and the topic list's layout. */
export const home = {
  /** A category with this many topics or fewer gets wide cards, two to a row (art beside text). */
  wideCardsUpTo: 2,
  preview: {
    /** The lesson and chapter "Open this lesson" goes to. */
    topicId: 'bubble-sort',
    chapterId: 'one-pass',
    /** The row it sorts: six distinct values (each tile is keyed by its value). */
    values: [5, 2, 6, 3, 8, 1],
    /** How long each step stays on screen. */
    stepMs: 1400,
    /** The pause on the sorted row before it starts again. */
    restMs: 3500,
    /** How long two tiles take to change places, in seconds (Motion's unit). */
    swapSeconds: 0.45,
  },
} as const;
