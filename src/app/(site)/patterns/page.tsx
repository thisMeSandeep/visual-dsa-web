import type { Metadata } from 'next';

import { JsonLd } from '@/components/json-ld';
import { patternsBreadcrumbs, patternsJsonLd, patternsMetadata } from '@/content/seo';
import { PatternsScreen } from '@/screens/patterns/patterns-screen';

export const metadata: Metadata = patternsMetadata;

export default function Page() {
  return (
    <>
      <JsonLd data={patternsJsonLd()} />
      <JsonLd data={patternsBreadcrumbs()} />
      <PatternsScreen />
    </>
  );
}
