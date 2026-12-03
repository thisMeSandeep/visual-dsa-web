import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getTopicMeta, topicStaticParams } from '@/content/registry';
import { TopicQuizScreen } from '@/screens/practice/topic-quiz-screen';

export const dynamicParams = false;
export const generateStaticParams = topicStaticParams;

export async function generateMetadata({
  params,
}: PageProps<'/topic/[topicId]/practice'>): Promise<Metadata> {
  const topic = getTopicMeta((await params).topicId);
  return topic ? { title: `${topic.title} quiz` } : {};
}

export default async function Page({ params }: PageProps<'/topic/[topicId]/practice'>) {
  const topic = getTopicMeta((await params).topicId);
  if (!topic) notFound();
  return <TopicQuizScreen topic={topic} />;
}
