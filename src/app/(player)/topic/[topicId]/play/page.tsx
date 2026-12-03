import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getTopicMeta, topicStaticParams } from '@/content/registry';
import { SandboxScreen } from '@/screens/sandbox/sandbox-screen';

export const dynamicParams = false;
export const generateStaticParams = topicStaticParams;

export async function generateMetadata({
  params,
}: PageProps<'/topic/[topicId]/play'>): Promise<Metadata> {
  const topic = getTopicMeta((await params).topicId);
  return topic ? { title: `${topic.title} sandbox` } : {};
}

export default async function Page({ params }: PageProps<'/topic/[topicId]/play'>) {
  const topic = getTopicMeta((await params).topicId);
  if (!topic) notFound();
  return <SandboxScreen topic={topic} />;
}
