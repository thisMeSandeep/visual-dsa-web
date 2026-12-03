import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getTopicMeta, topicStaticParams } from '@/content/registry';
import { LessonScreen } from '@/screens/lesson/lesson-screen';

export const dynamicParams = false;
export const generateStaticParams = topicStaticParams;

export async function generateMetadata({
  params,
}: PageProps<'/topic/[topicId]/learn'>): Promise<Metadata> {
  const topic = getTopicMeta((await params).topicId);
  return topic ? { title: `${topic.title} lesson` } : {};
}

export default async function Page({ params }: PageProps<'/topic/[topicId]/learn'>) {
  const topic = getTopicMeta((await params).topicId);
  if (!topic) notFound();
  return <LessonScreen topic={topic} />;
}
