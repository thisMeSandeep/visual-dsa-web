'use client';

import { TopicCard } from '@/components/topic-card';
import type { TopicMeta } from '@/content/schema';
import { useMounted } from '@/hooks/use-mounted';
import { useTopicStatus, type TopicStatus } from '@/hooks/use-topic-status';
import { chapterCount } from '@/utils/format';

/** A topic card whose status line fills in from saved progress after hydration. `wide`: the
 * drawing beside the text, for a part with a single topic. */
export function HomeTopicCard({ topic, wide = false }: { topic: TopicMeta; wide?: boolean }) {
  const mounted = useMounted();
  const saved = useTopicStatus(topic);
  const fresh: TopicStatus = { kind: 'progress', done: 0, total: topic.chapters.length };
  return (
    <TopicCard
      topicId={topic.id}
      title={topic.title}
      summary={topic.summary}
      subtitle={chapterCount(topic.chapters.length)}
      glyph={topic.glyph}
      category={topic.category}
      status={mounted ? saved : fresh}
      href={`/topic/${topic.id}`}
      wide={wide}
    />
  );
}
