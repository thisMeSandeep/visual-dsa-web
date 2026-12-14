/**
 * What search engines and chat apps see for each page (W-102, W-103): titles, descriptions,
 * canonical URLs, share images and structured data. Route files call these, so every page's
 * wording lives here, beside the rest of the learner-facing copy.
 */
import type { Metadata } from 'next';

import { config } from '@/config';

import { PRACTICE_SETS, practiceSetHref } from './practice-sets';
import { PATTERN_TOPICS, TOPIC_QUIZZES, TOPICS } from './registry';
import {
  CATEGORY_HREFS,
  CATEGORY_LABELS,
  CHEAT_SHEET_HREF,
  type PracticeSet,
  type TopicMeta,
} from './schema';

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
  title: 'Data structures and algorithms quizzes',
  description: `Practice questions on ${TOPICS.length} topics, a mixed quiz for spotting interview patterns, feedback on each answer, and a list of the ones you missed. Free.`,
  path: '/practice',
});

export const patternsMetadata = pageMetadata({
  title: 'Coding interview patterns',
  description: `The ${PATTERN_TOPICS.length} patterns behind most coding interview problems, and the clues in a question that point to each. Animated lessons, sandboxes and quizzes, free.`,
  path: '/patterns',
  image: shareImage(site.shareImage.patternsId, `Interview patterns on ${site.name}`),
});

/** The patterns' share card already shows the sheet's first rows, so this page uses it too. */
export const cheatSheetMetadata = pageMetadata({
  title: 'Coding interview patterns cheat sheet',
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
    title: `${topic.title} animated lesson`,
    description: `An animated, step-by-step lesson on ${topic.title}, in ${topic.chapters.length} chapters. ${topic.summary}`,
    path: `/topic/${topic.id}/learn`,
    image: topicImage(topic),
  });

export const sandboxMetadata = (topic: TopicMeta) =>
  pageMetadata({
    title: `${topic.title} visualiser`,
    description: `An interactive ${topic.title} sandbox: try your own inputs, and step through what happens, forwards and back. Free, in your browser.`,
    path: `/topic/${topic.id}/play`,
    image: topicImage(topic),
  });

export const quizMetadata = (topic: TopicMeta) => {
  const count = TOPIC_QUIZZES[topic.id as keyof typeof TOPIC_QUIZZES]?.questions.length;
  return pageMetadata({
    title: `${topic.title} quiz`,
    description: `${count === undefined ? 'Practice' : `${count} practice`} questions on ${topic.title}, with the answer explained after each one. Free.`,
    path: `/topic/${topic.id}/practice`,
    image: topicImage(topic),
  });
};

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
  educationalLevel: topic.category === 'patterns' ? 'Intermediate' : 'Beginner',
  isAccessibleForFree: true,
  inLanguage: 'en',
  teaches: topic.title,
  author: { '@type': 'Person', name: site.author.name, url: site.author.xUrl },
  isPartOf: { '@type': 'WebSite', name: site.name, url: absoluteUrl('/') },
});

/** schema.org data for the Interview patterns page: the topics it lists, in order. */
export const patternsJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: CATEGORY_LABELS.patterns,
  description: patternsMetadata.description,
  url: absoluteUrl(CATEGORY_HREFS.patterns),
  isAccessibleForFree: true,
  inLanguage: 'en',
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: PATTERN_TOPICS.map((topic, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: topic.title,
      url: absoluteUrl(`/topic/${topic.id}`),
    })),
  },
});

type Crumb = { name: string; path: string };
const PATTERNS_CRUMB: Crumb = { name: CATEGORY_LABELS.patterns, path: CATEGORY_HREFS.patterns };
const PRACTICE_CRUMB: Crumb = { name: 'Practice', path: '/practice' };

/** Where a page sits on the site, which search results show in place of its URL. Home is added. */
const breadcrumbs = (...crumbs: readonly Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: site.name, path: '/' }, ...crumbs].map(({ name, path }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: absoluteUrl(path),
  })),
});

export const patternsBreadcrumbs = () => breadcrumbs(PATTERNS_CRUMB);
export const cheatSheetBreadcrumbs = () =>
  breadcrumbs(PATTERNS_CRUMB, { name: 'Cheat sheet', path: CHEAT_SHEET_HREF });
export const practiceBreadcrumbs = () => breadcrumbs(PRACTICE_CRUMB);
export const practiceSetBreadcrumbs = (set: PracticeSet) =>
  breadcrumbs(PRACTICE_CRUMB, { name: set.title, path: practiceSetHref(set.id) });

/** Only the patterns have a page of their own above their topics; the rest are listed on Home. */
export const topicBreadcrumbs = (topic: TopicMeta) =>
  breadcrumbs(...(topic.category === 'patterns' ? [PATTERNS_CRUMB] : []), {
    name: topic.title,
    path: `/topic/${topic.id}`,
  });

/** A JSON-LD object as script text, with `<` escaped so the data can never close the tag. */
export const jsonLdText = (data: object) => JSON.stringify(data).replaceAll('<', '\\u003c');

/**
 * Every page a search engine should know about (the sitemap): each one that's indexed, so a topic's
 * lesson, sandbox and quiz as well as its own page. No dates: search engines ignore them unless
 * they're true for each page, and a build only knows when it ran.
 */
export const sitemapPaths = () => [
  '/',
  '/patterns',
  CHEAT_SHEET_HREF,
  '/practice',
  ...Object.values(PRACTICE_SETS).map((set) => practiceSetHref(set.id)),
  ...TOPICS.map((topic) => `/topic/${topic.id}`),
  ...TOPICS.flatMap((topic) =>
    ['learn', 'play', 'practice'].map((page) => `/topic/${topic.id}/${page}`),
  ),
];
