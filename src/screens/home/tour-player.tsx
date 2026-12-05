'use client';

import '@videojs/react/video/neutral-skin.css';
import { NeutralVideoSkin, Video, VideoPlayer } from '@videojs/react/video';

import { config } from '@/config';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

/**
 * The tour video in Video.js's Neutral skin (tour-player sets our accent, font and corners). It
 * only exists while the tour dialog is open, so closing the dialog stops it. It starts on its own,
 * with sound, since the learner just asked for it; a browser that blocks that leaves the poster
 * and the big play button. With reduced motion it waits for the play button instead.
 */
export function TourPlayer() {
  const reduced = useReducedMotion();
  return (
    <VideoPlayer poster={config.home.tour.poster}>
      <NeutralVideoSkin className="tour-player aspect-video w-full">
        <Video src={config.home.tour.src} playsInline preload="auto" autoPlay={!reduced} />
      </NeutralVideoSkin>
    </VideoPlayer>
  );
}
