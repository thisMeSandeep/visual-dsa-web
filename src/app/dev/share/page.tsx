import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ShareCardsScreen } from '@/screens/dev/share-cards-screen';

export const metadata: Metadata = { title: 'Share images', robots: { index: false } };

/** Dev showcase: every share image, for `bun run share-images` to capture. Development only. */
export default function SharePage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <ShareCardsScreen />;
}
