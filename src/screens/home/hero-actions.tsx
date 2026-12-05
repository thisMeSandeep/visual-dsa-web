'use client';

import { Button } from '@/components/button';
import { getTopicMeta } from '@/content/registry';
import type { TopicMeta } from '@/content/schema';
import { useMounted } from '@/hooks/use-mounted';
import { useProgress } from '@/stores/progress';

import { TourButton } from './tour-button';

/**
 * The hero's actions: start with the first topic, or continue the last one opened; try a quiz; or
 * watch the tour video.
 */
export function HeroActions({ first }: { first: TopicMeta }) {
  const mounted = useMounted();
  const lastId = useProgress((state) => state.lastTopicId);
  const last = mounted && lastId ? getTopicMeta(lastId) : undefined;
  const topic = last ?? first;
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        label={last ? `Continue ${last.title}` : `Start with ${first.title}`}
        href={`/topic/${topic.id}/learn`}
        variant="light"
        size="lg"
        icon="play"
        iconWeight="fill"
      />
      <Button label="Try a quiz" href="/practice" variant="glass" size="lg" icon="practice" />
      <TourButton />
    </div>
  );
}
