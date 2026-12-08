import type { Metadata } from 'next';

import { patternsMetadata } from '@/content/seo';
import { PatternsScreen } from '@/screens/patterns/patterns-screen';

export const metadata: Metadata = patternsMetadata;

export default function Page() {
  return <PatternsScreen />;
}
