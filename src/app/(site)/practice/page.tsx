import type { Metadata } from 'next';

import { JsonLd } from '@/components/json-ld';
import { practiceBreadcrumbs, practiceMetadata } from '@/content/seo';
import { PracticeScreen } from '@/screens/practice-hub/practice-screen';

export const metadata: Metadata = practiceMetadata;

export default function Page() {
  return (
    <>
      <JsonLd data={practiceBreadcrumbs()} />
      <PracticeScreen />
    </>
  );
}
