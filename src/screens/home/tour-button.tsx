'use client';

import dynamic from 'next/dynamic';

import { Dialog } from '@/components/dialog';
import { Icon } from '@/components/icon';

/**
 * The player's code (Video.js and its skin) loads only for visitors who want the tour: it starts
 * downloading when the pointer reaches the button or the keyboard focuses it, so it's usually ready
 * by the click. Until then the dialog holds an empty 16:9 frame of the same size.
 */
const loadTourPlayer = () => import('./tour-player').then((module) => module.TourPlayer);
const TourPlayer = dynamic(loadTourPlayer, {
  ssr: false,
  loading: () => <div className="aspect-video w-full rounded-lg bg-surface" />,
});

const preload = () => void loadTourPlayer();

/**
 * Home hero's "Watch the tour": a quiet third action beside the two pills, a glass disc with a
 * play mark and the words, which opens the promo video in a dialog.
 */
export function TourButton() {
  return (
    <Dialog
      title="A quick tour of Visual DSA"
      size="video"
      trigger={
        <button
          type="button"
          onPointerEnter={preload}
          onFocus={preload}
          className="pressable tint inline-flex h-12 items-center gap-3 rounded-full pr-4 text-body font-medium text-on-image focus-visible:outline-on-image"
        >
          <span className="glass flex size-10 items-center justify-center rounded-full border-hairline border-glass-line">
            <Icon name="play" size="xs" weight="fill" />
          </span>
          Watch the tour
        </button>
      }
    >
      <TourPlayer />
    </Dialog>
  );
}
