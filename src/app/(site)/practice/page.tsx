import type { Metadata } from 'next';

import { practiceMetadata } from '@/content/seo';
import { PracticeScreen } from '@/screens/practice-hub/practice-screen';

export const metadata: Metadata = practiceMetadata;

export default function Page() {
  return <PracticeScreen />;
}
