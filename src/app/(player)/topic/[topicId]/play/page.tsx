import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getTopicMeta, topicStaticParams } from '@/content/registry';
import { sandboxMetadata } from '@/content/seo';
import { SandboxScreen } from '@/screens/sandbox/sandbox-screen';

export const dynamicParams = false;
export const generateStaticParams = topicStaticParams;

export async function generateMetadata({
  params,
}: PageProps<'/topic/[topicId]/play'>): Promise<Metadata> {
  const topic = getTopicMeta((await params).topicId);
  return topic ? sandboxMetadata(topic) : {};
}

export default async function Page({ params }: PageProps<'/topic/[topicId]/play'>) {
  const topic = getTopicMeta((await params).topicId);
  if (!topic) notFound();
  return <SandboxScreen topic={topic} />;
}
