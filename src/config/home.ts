/** Home (F-101): the live lesson preview in the hero. */
export const home = {
  preview: {
    /** The lesson and chapter the hero plays on a loop. */
    topicId: 'bubble-sort',
    chapterId: 'one-pass',
    /** How long each step stays on screen. A little slower than the lesson's 1×, since nobody
     *  is driving it. */
    stepMs: 1800,
    /** The pause on the chapter's last step before it starts again. */
    restMs: 3200,
  },
} as const;
