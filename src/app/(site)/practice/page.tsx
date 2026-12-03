import type { Metadata } from 'next';

import { PracticeScreen } from '@/screens/practice-hub/practice-screen';

export const metadata: Metadata = { title: 'Practice' };

export default function Page() {
  return <PracticeScreen />;
}
