'use client';

import { motion } from 'motion/react';

import { config } from '@/config';

export type TileRowItem = { id: number; value: number };

export type TileRowProps = {
  items: readonly TileRowItem[];
  /** Each tile's colours, by its position in the row. */
  toneAt: (position: number) => string;
  /** Slide tiles to their new places when the order changes; off under reduced motion. */
  animate: boolean;
};

/**
 * A row of value tiles, keyed by id, so a reorder (a swap) slides the tiles into their new
 * places rather than redrawing them. Used by Home's bubble sort.
 */
export function TileRow({ items, toneAt, animate }: TileRowProps) {
  return (
    <ol className="grid grid-cols-6 gap-2 sm:gap-3">
      {items.map((item, position) => (
        <motion.li
          key={item.id}
          layout={animate}
          transition={{
            duration: config.home.preview.swapSeconds,
            ease: config.motion.canvas.moveEasing,
          }}
          className={`flex aspect-square items-center justify-center rounded-xl border-control font-mono text-value-lg font-medium tabular-nums transition-colors duration-press sm:text-value-xl ${toneAt(position)}`}
        >
          {item.value}
        </motion.li>
      ))}
    </ol>
  );
}
