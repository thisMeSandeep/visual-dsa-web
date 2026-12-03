import type { Metadata } from 'next';

import { PracticeScreen } from '@/screens/routes';

export const metadata: Metadata = { title: 'Practice' };

export default function Page() {
  return <PracticeScreen />;
}
