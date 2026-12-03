import { describe, expect, it } from 'vitest';

import { TOPIC_IDS } from '@/content/registry';
import { getLesson } from '@/hooks/use-lesson';
import { RENDERERS } from '@/viz/renderers/registry';

describe('lessons and renderers', () => {
  it('has a renderer for every scene in every lesson', () => {
    const missing: string[] = [];
    for (const topicId of TOPIC_IDS) {
      const lesson = getLesson(topicId);
      expect(lesson, `${topicId} has a lesson`).toBeDefined();
      for (const renderer of new Set(lesson!.steps.map((step) => step.scene.renderer))) {
        if (!RENDERERS[renderer]) missing.push(`${topicId}: ${renderer}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
