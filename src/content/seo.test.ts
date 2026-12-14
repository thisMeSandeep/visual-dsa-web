import { describe, expect, it } from 'vitest';

import { config } from '@/config';

import { PRACTICE_SETS } from './practice-sets';
import { getTopicMeta, PATTERN_TOPICS, TOPICS } from './registry';
import {
  cheatSheetBreadcrumbs,
  cheatSheetMetadata,
  homeMetadata,
  jsonLdText,
  lessonMetadata,
  pageMetadata,
  patternsJsonLd,
  patternsMetadata,
  practiceMetadata,
  practiceSetMetadata,
  quizMetadata,
  sandboxMetadata,
  sitemapPaths,
  topicBreadcrumbs,
  topicJsonLd,
  topicMetadata,
} from './seo';

/** Search results show about this many characters of a description before cutting it off. */
const DESCRIPTION_MAX = 200;

describe('page metadata', () => {
  it('gives every topic page its own title, description, canonical URL and share image', () => {
    const titles = new Set<unknown>();
    for (const topic of TOPICS) {
      const meta = topicMetadata(topic);
      titles.add(meta.title);
      expect(meta.description).toContain(topic.summary);
      expect(meta.description!.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(meta.alternates?.canonical).toBe(`/topic/${topic.id}`);
      expect(meta.openGraph?.images).toEqual([
        expect.objectContaining({ url: `/${config.site.shareImage.folder}/${topic.id}.png` }),
      ]);
    }
    expect(titles.size).toBe(TOPICS.length);
  });

  it('gives every page in the sitemap its own title, description and canonical URL', () => {
    const pages = [
      homeMetadata,
      patternsMetadata,
      cheatSheetMetadata,
      practiceMetadata,
      ...Object.values(PRACTICE_SETS).map(practiceSetMetadata),
      ...TOPICS.flatMap((topic) =>
        [topicMetadata, lessonMetadata, sandboxMetadata, quizMetadata].map((of) => of(topic)),
      ),
    ];
    const canonical = pages.map((page) => page.alternates?.canonical);
    expect([...canonical].sort()).toEqual([...sitemapPaths()].sort());
    for (const page of pages) {
      expect(page.description!.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(page.robots).toBeUndefined();
    }
    for (const field of ['title', 'description'] as const) {
      const values = pages.map((page) => JSON.stringify(page[field]));
      expect(new Set(values).size).toBe(pages.length);
    }
  });

  it('gives the player pages their own canonical URL and the topic’s share image', () => {
    const [topic] = TOPICS;
    const meta = lessonMetadata(topic!);
    expect(meta.alternates?.canonical).toBe(`/topic/${topic!.id}/learn`);
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('keeps Home’s title whole and uses the site’s share image', () => {
    expect(homeMetadata.title).toEqual({ absolute: expect.stringContaining(config.site.name) });
    expect(homeMetadata.openGraph?.images).toEqual([
      expect.objectContaining({ url: `/og/${config.site.shareImage.siteId}.png` }),
    ]);
  });

  it('gives each practice set its own page and share image, and /patterns its own image', () => {
    const set = PRACTICE_SETS['spot-the-pattern'];
    const meta = practiceSetMetadata(set);
    expect(meta.alternates?.canonical).toBe('/practice/spot-the-pattern');
    expect(meta.description!.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({ url: '/og/spot-the-pattern.png' }),
    ]);
    expect(patternsMetadata.openGraph?.images).toEqual([
      expect.objectContaining({ url: `/og/${config.site.shareImage.patternsId}.png` }),
    ]);
  });

  it('gives the cheat sheet its own page', () => {
    expect(cheatSheetMetadata.alternates?.canonical).toBe('/patterns/cheat-sheet');
    expect(cheatSheetMetadata.description!.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });

  it('asks search engines to skip pages with nothing to find', () => {
    const hidden = pageMetadata({
      title: 'Settings',
      description: 'x',
      path: '/settings',
      index: false,
    });
    expect(hidden.robots).toEqual({ index: false, follow: true });
    expect(homeMetadata.robots).toBeUndefined();
  });
});

describe('sitemap and structured data', () => {
  it('lists every indexed page once, and no dev, Settings or Revise page', () => {
    const paths = sitemapPaths();
    expect(paths).toEqual(
      expect.arrayContaining([
        '/',
        '/patterns',
        '/patterns/cheat-sheet',
        '/practice',
        '/practice/spot-the-pattern',
        ...TOPICS.map((topic) => `/topic/${topic.id}`),
        ...TOPICS.map((topic) => `/topic/${topic.id}/learn`),
        ...TOPICS.map((topic) => `/topic/${topic.id}/play`),
        ...TOPICS.map((topic) => `/topic/${topic.id}/practice`),
      ]),
    );
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.some((path) => /^\/(dev|settings|revise)/.test(path))).toBe(false);
  });

  it('describes a topic as a free learning resource with full URLs', () => {
    const [topic] = TOPICS;
    const data = topicJsonLd(topic!);
    expect(data).toMatchObject({ '@type': 'LearningResource', isAccessibleForFree: true });
    expect(data.url.startsWith(config.site.url)).toBe(true);
  });

  it('lists the pattern topics in order on the patterns page', () => {
    const { itemListElement } = patternsJsonLd().mainEntity;
    expect(itemListElement.map(({ name }) => name)).toEqual(
      PATTERN_TOPICS.map(({ title }) => title),
    );
    expect(itemListElement.map(({ position }) => position)).toEqual(
      PATTERN_TOPICS.map((_, index) => index + 1),
    );
  });

  it('says where a page sits, from Home down', () => {
    const trail = (data: ReturnType<typeof topicBreadcrumbs>) =>
      data.itemListElement.map(({ position, name, item }) => [
        position,
        name,
        item.replace(config.site.url, ''),
      ]);
    expect(trail(topicBreadcrumbs(getTopicMeta('union-find')!))).toEqual([
      [1, 'Visual DSA', '/'],
      [2, 'Interview patterns', '/patterns'],
      [3, 'Union-Find', '/topic/union-find'],
    ]);
    expect(trail(topicBreadcrumbs(getTopicMeta('stack')!))).toEqual([
      [1, 'Visual DSA', '/'],
      [2, 'Stack', '/topic/stack'],
    ]);
    expect(trail(cheatSheetBreadcrumbs()).at(-1)).toEqual([
      3,
      'Cheat sheet',
      '/patterns/cheat-sheet',
    ]);
  });

  it('escapes < so the data can never close its script tag', () => {
    expect(jsonLdText({ name: '</script>' })).not.toContain('</script>');
  });
});
