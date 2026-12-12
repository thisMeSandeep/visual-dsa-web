import type { Metadata } from 'next';

import { cheatSheetMetadata } from '@/content/seo';
import { CheatSheetScreen } from '@/screens/patterns/cheat-sheet-screen';

export const metadata: Metadata = cheatSheetMetadata;

export default function Page() {
  return <CheatSheetScreen />;
}
