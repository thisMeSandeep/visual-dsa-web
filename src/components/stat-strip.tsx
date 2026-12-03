export type Stat = { label: string; value: string };

export type StatStripProps = {
  items: readonly Stat[];
  className?: string;
};

/** Equal columns between two hairlines: label above, mono value below. */
export function StatStrip({ items, className = '' }: StatStripProps) {
  return (
    <dl
      className={`flex flex-wrap gap-x-3 gap-y-4 border-t-hairline border-b-hairline border-line py-4 ${className}`}
    >
      {items.map((item) => (
        <div key={item.label} className="flex min-w-24 flex-1 flex-col gap-1">
          <dt className="text-label text-muted">{item.label}</dt>
          <dd className="font-mono text-value-lg font-bold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
