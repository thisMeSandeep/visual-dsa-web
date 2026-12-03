import Link from 'next/link';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import type { TopicMeta } from '@/content/schema';

import { PlaceholderScreen } from './placeholder-screen';

/*
 * Placeholder screens for every route (Step 2.1). Each is replaced by its real screen, in its own
 * folder under src/screens/, by the step named in its note.
 */

/** Full height, without the site navigation: the lesson player owns the whole screen. */
export function LessonScreen({ topic }: { topic: TopicMeta }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-top-bar items-center gap-2 border-b-hairline border-line px-2">
        <Link
          href={`/topic/${topic.id}`}
          aria-label={`Close, back to ${topic.title}`}
          className="pressable tint inline-flex size-11 items-center justify-center rounded-full"
        >
          <Icon name="close" />
        </Link>
        <h1 className="text-body font-bold">{topic.title}</h1>
      </header>
      <PlaceholderScreen title="Lesson" note="The lesson player (Phase 3)." />
    </div>
  );
}

export function SandboxScreen({ topic }: { topic: TopicMeta }) {
  return <PlaceholderScreen title={`${topic.title} sandbox`} note="The sandbox (Phase 4)." />;
}

export function TopicQuizScreen({ topic }: { topic: TopicMeta }) {
  return <PlaceholderScreen title={`${topic.title} quiz`} note="The topic quiz (Phase 5)." />;
}

export function PracticeScreen() {
  return (
    <PlaceholderScreen title="Practice" note="Next up and every topic's quiz (Phase 5).">
      <div>
        <Button label="Revise" variant="practice" href="/revise" />
      </div>
    </PlaceholderScreen>
  );
}

export function ReviseScreen() {
  return <PlaceholderScreen title="Revise" note="A mixed revision session (Phase 5)." />;
}

/** The themed 404: unknown topics and mistyped URLs. */
export function NotFoundScreen() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-value-lg text-muted">404</p>
        <h1 className="text-title font-bold">There’s no page here</h1>
        <p className="text-body text-ink-2">
          The link may be mistyped, or the topic may have moved.
        </p>
      </div>
      <Button label="See all topics" href="/" />
    </main>
  );
}
