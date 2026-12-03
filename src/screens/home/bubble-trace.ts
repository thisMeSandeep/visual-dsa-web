/** One item in the row, keyed by its value so a swap animates as two tiles changing places. */
export type BubbleItem = { id: number; value: number };

/** What the hero shows at one step of the sort. */
export type BubbleFrame = {
  /** The row, in its order at this step. */
  items: readonly BubbleItem[];
  /** The two positions being compared, if any. */
  compare?: readonly [number, number];
  /** Positions from here to the end are in their final place. */
  sortedFrom: number;
  /** What's happening, with `**bold**` values. */
  caption: string;
};

/**
 * Bubble sort as a list of steps for the Home hero (F-101): each comparison, each swap, each
 * value settling at the end of the row, and the early exit when a pass swaps nothing.
 */
export function bubbleFrames(values: readonly number[]): BubbleFrame[] {
  const items: BubbleItem[] = values.map((value) => ({ id: value, value }));
  const n = items.length;
  const frames: BubbleFrame[] = [];
  const push = (caption: string, sortedFrom: number, compare?: readonly [number, number]) =>
    frames.push({ items: [...items], sortedFrom, caption, ...(compare ? { compare } : {}) });

  push(
    'Bubble sort walks the row, comparing neighbours and swapping any pair that’s out of order.',
    n,
  );
  for (let pass = 0; pass < n - 1; pass++) {
    const end = n - 1 - pass;
    let swapped = false;
    for (let j = 0; j < end; j++) {
      const a = items[j]!.value;
      const b = items[j + 1]!.value;
      const pair = [j, j + 1] as const;
      if (a > b) {
        push(`Compare **${a}** and **${b}**. ${a} is bigger, so they swap.`, end + 1, pair);
        [items[j], items[j + 1]] = [items[j + 1]!, items[j]!];
        swapped = true;
        push(`**${a}** moves one step right.`, end + 1, pair);
      } else {
        push(`Compare **${a}** and **${b}**. They’re in order, so they stay.`, end + 1, pair);
      }
    }
    if (!swapped) {
      push('That pass swapped nothing, so the whole row is already in order.', 0);
      return [...frames, finalFrame(items)];
    }
    push(`**${items[end]!.value}** has bubbled to the end. It’s in its place.`, end);
  }
  return [...frames, finalFrame(items)];
}

const finalFrame = (items: readonly BubbleItem[]): BubbleFrame => ({
  items: [...items],
  sortedFrom: 0,
  caption: 'Sorted. Each pass carried the largest value left to its place at the end.',
});
