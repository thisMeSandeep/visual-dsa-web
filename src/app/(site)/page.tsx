import type { Metadata } from 'next';

import { JsonLd } from '@/components/json-ld';
import { homeMetadata, siteJsonLd } from '@/content/seo';
import { HomeScreen } from '@/screens/home/home-screen';

export const metadata: Metadata = homeMetadata;

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteJsonLd()} />
      <HomeScreen />
    </>
  );
}
