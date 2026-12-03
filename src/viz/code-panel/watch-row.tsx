export type Variables = Readonly<Record<string, string>>;

/**
 * The step's live variables (F-503): `i = 3   top = 42` in mono, one line that scrolls sideways
 * when long. A variable that changed on this step (or just appeared) is in `signal-ink`, like the
 * counters. The row keeps its height when a step has none, so the code doesn't jump.
 */
export function WatchRow({
  vars,
  previous,
}: {
  vars?: Variables | undefined;
  previous?: Variables | undefined;
}) {
  const names = Object.keys(vars ?? {});
  return (
    <div className="flex min-h-8 shrink-0 items-center gap-4 overflow-x-auto border-b-hairline border-line px-4 font-mono text-index whitespace-nowrap">
      {names.length === 0 ? (
        <span className="text-muted">
          <span aria-hidden>–</span>
          <span className="sr-only">No variables at this step</span>
        </span>
      ) : (
        <>
          <span className="sr-only">Variables:</span>
          {names.map((name) => (
            <span
              key={name}
              className={previous?.[name] === vars![name] ? 'text-ink-2' : 'text-signal-ink'}
            >
              {name} = {vars![name]}
            </span>
          ))}
        </>
      )}
    </div>
  );
}
