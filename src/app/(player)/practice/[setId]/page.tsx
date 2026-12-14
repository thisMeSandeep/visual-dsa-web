import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/json-ld';
import { getPracticeSet, practiceSetStaticParams } from '@/content/practice-sets';
import { practiceSetBreadcrumbs, practiceSetMetadata } from '@/content/seo';
import { SetQuizScreen } from '@/screens/practice/set-quiz-screen';

export const dynamicParams = false;
export const generateStaticParams = practiceSetStaticParams;

export async function generateMetadata({
  params,
}: PageProps<'/practice/[setId]'>): Promise<Metadata> {
  const set = getPracticeSet((await params).setId);
  return set ? practiceSetMetadata(set) : {};
}

export default async function Page({ params }: PageProps<'/practice/[setId]'>) {
  const set = getPracticeSet((await params).setId);
  if (!set) notFound();
  return (
    <>
      <JsonLd data={practiceSetBreadcrumbs(set)} />
      <SetQuizScreen set={set} />
    </>
  );
}
