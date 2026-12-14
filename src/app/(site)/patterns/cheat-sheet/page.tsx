import type { Metadata } from 'next';

import { JsonLd } from '@/components/json-ld';
import { cheatSheetBreadcrumbs, cheatSheetMetadata } from '@/content/seo';
import { CheatSheetScreen } from '@/screens/patterns/cheat-sheet-screen';

export const metadata: Metadata = cheatSheetMetadata;

export default function Page() {
  return (
    <>
      <JsonLd data={cheatSheetBreadcrumbs()} />
      <CheatSheetScreen />
    </>
  );
}
