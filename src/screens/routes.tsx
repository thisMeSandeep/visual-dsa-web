import Link from 'next/link';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import type { TopicMeta } from '@/content/schema';
import { TOPICS } from '@/content/registry';

import { PlaceholderScreen } from './placeholder-screen';

/*
 * Placeholder screens for every route (Step 2.1). Each is replaced by its real screen, in its own
 * folder under src/screens/, by the step named in its note.
 */

export function HomeScreen() {
  return (
    <PlaceholderScreen title="Learn" note="The topic grid, by category (Step 2.3).">
      <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
        {TOPICS.map((topic) => (
          <li key={topic.id}>
            <Link
              href={`/topic/${topic.id}`}
              className="flex min-h-touch items-center text-body text-primary underline-offset-4 hover:underline"
            >
              {topic.title}
            </Link>
          </li>
        ))}
      </ul>
    </PlaceholderScreen>
  );
}

export function TopicScreen({ topic }: { topic: TopicMeta }) {
  return (
    <PlaceholderScreen
      title={topic.title}
      note="Summary, how it scales, chapters, reference sheet (Step 2.4)."
    >
      <div className="flex flex-wrap gap-3">
        <Button label="Start" icon="play" iconWeight="fill" href={`/topic/${topic.id}/learn`} />
        <Button label="Sandbox" variant="sandbox" href={`/topic/${topic.id}/play`} />
        <Button label="Practice" variant="practice" href={`/topic/${topic.id}/practice`} />
      </div>
    </PlaceholderScreen>
  );
}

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

export function SettingsScreen() {
  return <PlaceholderScreen title="Settings" note="Theme, accent, code and motion (Step 2.2)." />;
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
