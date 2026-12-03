import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CanvasScreen } from '@/screens/dev/canvas-screen';

export const metadata: Metadata = { title: 'Canvas', robots: { index: false } };

/** Dev showcase: a stack trace stepped through on the canvas. Development only. */
export default function CanvasPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <CanvasScreen />;
}
