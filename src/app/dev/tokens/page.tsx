import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { TokensScreen } from '@/screens/dev/tokens-screen';

export const metadata: Metadata = { title: 'Tokens', robots: { index: false } };

/** Dev showcase: every design token, in both themes and every accent. Development only. */
export default function TokensPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <TokensScreen />;
}
