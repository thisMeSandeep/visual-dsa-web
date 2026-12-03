'use client';

import { Dialog } from '@/components/dialog';
import { LEGEND_GROUPS } from '@/viz/state-legend';
import { StateSwatch } from '@/viz/state-swatch';

/** The rest of the canvas's vocabulary, besides element states. */
const MARKS: readonly { title: string; meaning: string }[] = [
  {
    title: 'Pointers',
    meaning: 'An orange label and arrow, such as top, i or cur, marks a position.',
  },
  {
    title: 'Arrows',
    meaning: 'Grey arrows are links: a node’s next, a bucket’s chain. An orange one just changed.',
  },
  {
    title: 'Callouts',
    meaning: 'A note on an orange chip, such as h("Sid") = 288, shows a calculation.',
  },
  {
    title: 'Counters',
    meaning:
      'The numbers above the canvas count this operation’s comparisons, reads, writes and swaps.',
  },
];

/** Every state the canvas uses, drawn as the canvas draws it, with what it means (F-306). */
export function LegendDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Legend">
      <ul className="flex flex-col gap-4">
        {LEGEND_GROUPS.map((group) => (
          <li key={group.title} className="flex gap-4">
            <span className="flex w-20 shrink-0 flex-wrap gap-1 pt-1">
              {group.states.map((state) => (
                <StateSwatch key={state} state={state} />
              ))}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-body font-bold">{group.title}</span>
              <span className="text-body text-ink-2">{group.meaning}</span>
            </span>
          </li>
        ))}
      </ul>
      <h3 className="pt-2 text-label font-medium text-muted">Also on the canvas</h3>
      <ul className="flex flex-col gap-2">
        {MARKS.map((mark) => (
          <li key={mark.title} className="text-body text-ink-2">
            <span className="font-bold text-ink">{mark.title}.</span> {mark.meaning}
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
