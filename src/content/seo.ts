/**
 * What search engines and chat apps see for each page (W-102, W-103): titles, descriptions,
 * canonical URLs, share images and structured data. Route files call these, so every page's
 * wording lives here, beside the rest of the learner-facing copy.
 */
import type { Metadata } from 'next';

import { config } from '@/config';

import { PRACTICE_SETS, practiceSetHref } from './practice-sets';
import { TOPICS } from './registry';
import { CHEAT_SHEET_HREF, type PracticeSet, type TopicMeta } from './schema';

const { site } = config;

/** A path on the site as a full URL. */
export const absoluteUrl = (path: string) => new URL(path, site.url).toString();

/** The share image for a topic, a practice set or a page, or the site's own when no id is given. */
export function shareImage(id: string = site.shareImage.siteId, alt: string = site.name) {
  return {
    url: `/${site.shareImage.folder}/${id}.png`,
    width: site.shareImage.width,
    height: site.shareImage.height,
    alt,
  };
}

type PageMetadata = {
  /** The page's own title; the site's name is added by the title template. */
  title: string;
  /** Use this title as it is, without the site's name after it (Home). */
  absoluteTitle?: boolean;
  description: string;
  /** The page's path, for its canonical URL and share card. */
  path: string;
  image?: ReturnType<typeof shareImage>;
  /** Pages with nothing for a search engine (Settings, Revise) say so. */
  index?: boolean;
};

/**
 * One page's metadata. Open Graph and X fields are restated in full on every page, because a
 * page's `openGraph` replaces its layout's rather than merging with it.
 */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  image = shareImage(),
  index = true,
}: PageMetadata): Metadata {
  const fullTitle = absoluteTitle ? title : site.titleTemplate.replace('%s', title);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: site.locale,
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
      creator: site.author.xHandle,
    },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

/** The site's defaults, set once in the root layout. */
export const siteMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: site.titleTemplate },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author.name, url: site.author.xUrl }],
  creator: site.author.name,
  category: 'education',
};

export const homeMetadata = pageMetadata({
  title: `${site.name}: learn data structures and algorithms step by step`,
  absoluteTitle: true,
  description: `Learn data structures and algorithms step by step, with animated lessons, a sandbox and quizzes. ${TOPICS.length} topics, completely free.`,
  path: '/',
});

export const practiceMetadata = pageMetadata({
  title: 'Practice',
  description:
    'A short quiz for every topic, a mixed quiz for spotting interview patterns, feedback on each answer, and a revise list of the questions you missed.',
  path: '/practice',
});

export const patternsMetadata = pageMetadata({
  title: 'Interview patterns',
  description:
    'The shapes most coding interview problems take, and the clues in a question that point to each. Animated lessons, sandboxes and quizzes, free.',
  path: '/patterns',
  image: shareImage(site.shareImage.patternsId, `Interview patterns on ${site.name}`),
});

/** The patterns' share card already shows the sheet's first rows, so this page uses it too. */
export const cheatSheetMetadata = pageMetadata({
  title: 'Interview patterns cheat sheet',
  description:
    'One table of the clues in a coding interview problem, the pattern each points to, and its usual time cost, for arrays, strings, linked lists, trees and graphs. Free.',
  path: CHEAT_SHEET_HREF,
  image: shareImage(site.shareImage.patternsId, `Interview patterns on ${site.name}`),
});

/** A practice set's quiz, such as Spot the pattern. */
export const practiceSetMetadata = (set: PracticeSet) =>
  pageMetadata({
    title: `${set.title} quiz`,
    description: `${set.summary} ${set.questions.length} questions, with the clue explained after each answer. Free.`,
    path: practiceSetHref(set.id),
    image: shareImage(set.id, `${set.title} on ${site.name}`),
  });

export const settingsMetadata = pageMetadata({
  title: 'Settings',
  description: 'Theme, motion, code language and your saved progress.',
  path: '/settings',
  index: false,
});

export const reviseMetadata = pageMetadata({
  title: 'Revise',
  description: 'The questions you missed, asked again until you get them right.',
  path: '/revise',
  index: false,
});

const topicImage = (topic: TopicMeta) => shareImage(topic.id, `${topic.title} on ${site.name}`);

/** A topic's own page: the one each topic is found by. */
export const topicMetadata = (topic: TopicMeta) =>
  pageMetadata({
    title: `${topic.title}, explained step by step`,
    description: `${topic.summary} Learn it with an animated lesson, a sandbox and a quiz. Free.`,
    path: `/topic/${topic.id}`,
    image: topicImage(topic),
  });

export const lessonMetadata = (topic: TopicMeta) =>
  pageMetadata({
    title: `${topic.title} lesson`,
    description: `An animated, step-by-step lesson on ${topic.title}, in ${topic.chapters.length} chapters. ${topic.summary}`,
    path: `/topic/${topic.id}/learn`,
    image: topicImage(topic),
  });

export const sandboxMetadata = (topic: TopicMeta) =>
  pageMetadata({
    title: `${topic.title} sandbox`,
    description: `Try your own inputs on ${topic.title} and watch every step as it happens.`,
    path: `/topic/${topic.id}/play`,
    image: topicImage(topic),
  });

export const quizMetadata = (topic: TopicMeta) =>
  pageMetadata({
    title: `${topic.title} quiz`,
    description: `Test what you know about ${topic.title} with a short quiz, with feedback on every answer.`,
    path: `/topic/${topic.id}/practice`,
    image: topicImage(topic),
  });

/** schema.org data for Home: the site, for search engines that show a site name. */
export const siteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: site.name,
  url: absoluteUrl('/'),
  description: homeMetadata.description,
  inLanguage: 'en',
});

/** schema.org data for a topic page (W-103): a free, interactive learning resource. */
export const topicJsonLd = (topic: TopicMeta) => ({
  '@context': 'https://schema.org',
  '@type': 'LearningResource',
  name: topic.title,
  description: topic.summary,
  url: absoluteUrl(`/topic/${topic.id}`),
  image: absoluteUrl(topicImage(topic).url),
  learningResourceType: ['Interactive lesson', 'Quiz'],
  educationalLevel: 'Beginner',
  isAccessibleForFree: true,
  inLanguage: 'en',
  teaches: topic.title,
  isPartOf: { '@type': 'WebSite', name: site.name, url: absoluteUrl('/') },
});

/** A JSON-LD object as script text, with `<` escaped so the data can never close the tag. */
export const jsonLdText = (data: object) => JSON.stringify(data).replaceAll('<', '\\u003c');

/** Every page a search engine should know about (the sitemap). */
export const sitemapPaths = () => [
  '/',
  '/patterns',
  CHEAT_SHEET_HREF,
  '/practice',
  ...Object.values(PRACTICE_SETS).map((set) => practiceSetHref(set.id)),
  ...TOPICS.map((topic) => `/topic/${topic.id}`),
];
