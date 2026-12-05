/** Home (F-101): the hero's bubble sort, and the topic list's layout. */
export const home = {
  /** Topics in Home's "Pick up where you left off" row: started ones first, then the next ones. */
  continueMax: 3,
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
  /**
   * The hero's "Watch the tour": the promo video, played in a dialog. The files are in
   * public/tour/: a 720p H.264 copy of the promo (about 2.8 MB, `+faststart` so it plays while it
   * downloads) and a still from it as the poster. Neither is precached for offline use.
   */
  tour: {
    src: '/tour/visual-dsa-tour.mp4',
    poster: '/tour/poster.jpg',
  },
} as const;
