'use client';

import { Dialog } from '@/components/dialog';
import { ReferenceSheet } from '@/components/reference-sheet';
import { StatStrip } from '@/components/stat-strip';
import { TOPIC_REFERENCES } from '@/content/registry';
import type { TopicMeta } from '@/content/schema';

/**
 * The reference sheet over the lesson (F-801–F-803): the topic's summary, how it scales and the
 * sheet itself, built from the same components and data as the topic page.
 */
export function ReferenceDialog({
  topic,
  open,
  onOpenChange,
}: {
  topic: TopicMeta;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const reference = TOPIC_REFERENCES[topic.id as keyof typeof TOPIC_REFERENCES];
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`${topic.title} reference`}
      description={topic.summary}
      size="wide"
    >
      <section aria-labelledby="dialog-scales" className="flex flex-col gap-3">
        <h3 id="dialog-scales" className="text-headline font-bold">
          How it scales
        </h3>
        <StatStrip items={topic.complexity} />
      </section>
      {reference ? <ReferenceSheet reference={reference} /> : null}
    </Dialog>
  );
}
