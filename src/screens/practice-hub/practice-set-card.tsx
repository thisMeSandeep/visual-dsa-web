'use client';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { ProgressBar } from '@/components/progress-bar';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { captionSegments } from '@/content/captions';
import { cheatSheet } from '@/content/patterns/cheat-sheet';
import { practiceSetHref } from '@/content/practice-sets';
import { getTopicMeta } from '@/content/registry';
import type { PracticeSet } from '@/content/schema';
import { useMounted } from '@/hooks/use-mounted';
import { useProgress } from '@/stores/progress';

/** The cheat sheet's first row, drawn beside the card: what spotting a pattern looks like. */
const [example] = cheatSheet[0]!.rows;
const exampleTopic = getTopicMeta(example!.topicId);

/**
 * A practice set's card (Spot the pattern), on Practice and on /patterns: what it is, its size or
 * best score, and a button to start. Beside it on wider screens, one clue from the cheat sheet,
 * its key words marked in orange, pointing to its pattern. The score fills in after load.
 */
export function PracticeSetCard({
  set,
  headingLevel = 'h2',
}: {
  set: PracticeSet;
  /** h2 on Practice, where it is a part of the page; h3 inside a section on /patterns. */
  headingLevel?: 'h2' | 'h3';
}) {
  const mounted = useMounted();
  const saved = useProgress((state) => state.sets[set.id]);
  const score = mounted ? saved : undefined;
  const total = set.questions.length;
  const perfect = score !== undefined && score.best === score.total;
  const Heading = headingLevel;
  const headingId = `set-${set.id}`;
  return (
    <section
      aria-labelledby={headingId}
      className="flex items-center gap-8 rounded-sheet border-hairline border-line bg-surface-raised p-5 sm:p-7"
    >
      <div className="flex flex-1 flex-col items-start gap-2">
        <p
          className={`flex items-center gap-1.5 text-label font-medium ${CATEGORY_TEXT_CLASS.patterns}`}
        >
          <Icon name="cat-patterns" size="xs" weight="duotone" />
          Every pattern, mixed
        </p>
        <Heading id={headingId} className="font-serif text-title text-balance">
          {set.title}
        </Heading>
        <p className="max-w-prose text-body text-pretty text-ink-2">{set.summary}</p>
        {score ? (
          <p className="flex w-full max-w-xs items-center gap-2 text-label text-muted">
            <ProgressBar
              value={score.best / score.total}
              tone={perfect ? 'success' : 'primary'}
              className="flex-1"
            />
            <span className="font-mono text-index text-ink tabular-nums">
              {score.best}/{score.total}
            </span>
            <span className="sr-only">best score</span>
          </p>
        ) : (
          <p className="text-label text-muted">{total} questions</p>
        )}
        <Button
          label={score ? 'Try it again' : 'Start spotting'}
          icon="play"
          iconWeight="fill"
          size="lg"
          href={practiceSetHref(set.id)}
          className="mt-3"
        />
      </div>
      {example && exampleTopic ? (
        <figure
          aria-hidden
          className="hidden w-72 shrink-0 flex-col gap-3 rounded-lg bg-background p-4 md:flex"
        >
          <p className="text-body-sm text-pretty text-ink-2">
            {captionSegments(example.clue).map((segment, index) =>
              segment.bold ? (
                <mark
                  key={index}
                  className="rounded-sm bg-signal-soft px-0.5 font-medium text-signal-ink"
                >
                  {segment.text}
                </mark>
              ) : (
                segment.text
              ),
            )}
          </p>
          <p className="flex items-center gap-2 border-t-hairline border-line pt-3 text-body-sm">
            <span className={CATEGORY_TEXT_CLASS.patterns}>
              <Icon name="go" size="xs" />
            </span>
            <span className="flex-1 font-medium text-ink">{exampleTopic.title}</span>
            <span className="font-mono text-index text-muted">{example.cost}</span>
          </p>
        </figure>
      ) : null}
    </section>
  );
}
