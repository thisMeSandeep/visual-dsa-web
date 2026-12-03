import type { Metadata } from 'next';

import { ReviseScreen } from '@/screens/routes';

export const metadata: Metadata = { title: 'Revise' };

export default function Page() {
  return <ReviseScreen />;
}
