import type { CounterName, Counters } from '@/engine/core/types';

/** Shown in this order, each once it has counted something. */
const ORDER: readonly CounterName[] = ['comparisons', 'reads', 'writes', 'swaps'];

/**
 * What the operation has cost so far (F-902), e.g. `comparisons 3   reads 2`. A count that
 * changed on this step is in `signal-ink`, so the eye catches what just happened.
 */
export function OperationCounters({
  counters,
  previous,
  className = '',
}: {
  counters: Readonly<Counters>;
  /** The step before, to mark what changed. */
  previous?: Readonly<Counters> | undefined;
  className?: string;
}) {
  const shown = ORDER.filter((name) => counters[name] > 0);
  return (
    <p className={`flex flex-wrap gap-x-4 gap-y-1 font-mono text-index ${className}`}>
      {shown.length > 0 ? <span className="sr-only">Operation counts:</span> : null}
      {shown.map((name) => (
        <span
          key={name}
          className={`whitespace-nowrap ${
            previous && previous[name] !== counters[name] ? 'text-signal-ink' : 'text-ink-2'
          }`}
        >
          {name} {counters[name]}
        </span>
      ))}
    </p>
  );
}
