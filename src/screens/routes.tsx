import { Button } from '@/components/button';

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
