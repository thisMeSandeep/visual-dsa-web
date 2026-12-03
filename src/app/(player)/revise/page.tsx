import type { Metadata } from 'next';

import { ReviseScreen } from '@/screens/practice/revise-screen';

export const metadata: Metadata = { title: 'Revise' };

export default function Page() {
  return <ReviseScreen />;
}
