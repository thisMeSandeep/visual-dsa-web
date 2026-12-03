import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ComponentsScreen } from '@/screens/dev/components-screen';

export const metadata: Metadata = { title: 'Components', robots: { index: false } };

/** Dev showcase: every shared component in every state. Development only. */
export default function ComponentsPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <ComponentsScreen />;
}
