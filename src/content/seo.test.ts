import { describe, expect, it } from 'vitest';

import { config } from '@/config';

import { PRACTICE_SETS } from './practice-sets';
import { TOPICS } from './registry';
import {
  cheatSheetMetadata,
  homeMetadata,
  jsonLdText,
  lessonMetadata,
  pageMetadata,
  patternsMetadata,
  practiceSetMetadata,
  sitemapPaths,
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
  it('lists Home, Practice, the practice sets and every topic page, and no dev pages', () => {
    const paths = sitemapPaths();
    expect(paths).toEqual(
      expect.arrayContaining([
        '/',
        '/patterns',
        '/patterns/cheat-sheet',
        '/practice',
        '/practice/spot-the-pattern',
        ...TOPICS.map((topic) => `/topic/${topic.id}`),
      ]),
    );
    expect(paths.some((path) => path.startsWith('/dev'))).toBe(false);
  });

  it('describes a topic as a free learning resource with full URLs', () => {
    const [topic] = TOPICS;
    const data = topicJsonLd(topic!);
    expect(data).toMatchObject({ '@type': 'LearningResource', isAccessibleForFree: true });
    expect(data.url.startsWith(config.site.url)).toBe(true);
  });

  it('escapes < so the data can never close its script tag', () => {
    expect(jsonLdText({ name: '</script>' })).not.toContain('</script>');
  });
});
