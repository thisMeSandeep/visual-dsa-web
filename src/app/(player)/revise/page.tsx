import type { Metadata } from 'next';

import { reviseMetadata } from '@/content/seo';
import { ReviseScreen } from '@/screens/practice/revise-screen';

export const metadata: Metadata = reviseMetadata;

export default function Page() {
  return <ReviseScreen />;
}
