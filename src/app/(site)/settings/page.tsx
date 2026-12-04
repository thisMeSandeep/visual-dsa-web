import type { Metadata } from 'next';

import { settingsMetadata } from '@/content/seo';
import { SettingsScreen } from '@/screens/settings/settings-screen';

export const metadata: Metadata = settingsMetadata;

export default function Page() {
  return <SettingsScreen />;
}
