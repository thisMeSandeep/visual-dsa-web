import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/json-ld';
import { getTopicMeta, topicStaticParams } from '@/content/registry';
import { topicBreadcrumbs, topicJsonLd, topicMetadata } from '@/content/seo';
import { TopicScreen } from '@/screens/topic/topic-screen';

export const dynamicParams = false;
export const generateStaticParams = topicStaticParams;

export async function generateMetadata({
  params,
}: PageProps<'/topic/[topicId]'>): Promise<Metadata> {
  const topic = getTopicMeta((await params).topicId);
  return topic ? topicMetadata(topic) : {};
}

export default async function Page({ params }: PageProps<'/topic/[topicId]'>) {
  const topic = getTopicMeta((await params).topicId);
  if (!topic) notFound();
  return (
    <>
      <JsonLd data={topicJsonLd(topic)} />
      <JsonLd data={topicBreadcrumbs(topic)} />
      <TopicScreen topic={topic} />
    </>
  );
}
