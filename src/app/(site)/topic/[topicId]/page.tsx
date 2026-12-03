import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getTopicMeta, topicStaticParams } from '@/content/registry';
import { TopicScreen } from '@/screens/topic/topic-screen';

export const dynamicParams = false;
export const generateStaticParams = topicStaticParams;

export async function generateMetadata({
  params,
}: PageProps<'/topic/[topicId]'>): Promise<Metadata> {
  const topic = getTopicMeta((await params).topicId);
  return topic ? { title: topic.title, description: topic.summary } : {};
}

export default async function Page({ params }: PageProps<'/topic/[topicId]'>) {
  const topic = getTopicMeta((await params).topicId);
  if (!topic) notFound();
  return <TopicScreen topic={topic} />;
}
