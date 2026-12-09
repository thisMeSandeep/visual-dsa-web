/**
 * bun run validate:content
 *
 * Checks every topic, practice set and the patterns cheat sheet against the content schemas and
 * compiles every lesson, plus what content
 * alone can't see: every folder under src/content/topics is registered, every glyph name exists,
 * every lesson scene exists with one caption per step, and every share image (public/og/) exists
 * at the right size.
 * Exits with code 1 when anything is wrong, so CI fails before broken content ships.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { GLYPH_NAMES } from '@/components/topic-glyph/glyphs';
import { config } from '@/config';
import {
  TOPIC_IDS,
  TOPIC_LESSONS,
  TOPIC_METAS,
  TOPIC_QUIZZES,
  TOPIC_REFERENCES,
} from '@/content/registry';
import { PRACTICE_SET_IDS } from '@/content/practice-sets';
import { validateContent, type ContentIssue } from '@/content/validate';
import { SCENES } from '@/viz/scenes';

import { sceneIssues } from './lib/check-scenes';
import { pngSize } from './lib/png-size';

const TOPICS_DIR = join(import.meta.dirname, '..', 'src', 'content', 'topics');
const SHARE = config.site.shareImage;
const SHARE_DIR = join(import.meta.dirname, '..', 'public', SHARE.folder);

const registered = new Set<string>(TOPIC_IDS);
const glyphs = new Set<string>(GLYPH_NAMES);

const unregisteredFolders: ContentIssue[] = readdirSync(TOPICS_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !registered.has(entry.name))
  .map((entry) => ({
    topicId: entry.name,
    path: '',
    message:
      'Folder exists in src/content/topics but is not in TOPIC_IDS (src/content/registry.ts)',
  }));

const unknownGlyphs: ContentIssue[] = Object.entries(TOPIC_METAS)
  .filter(([, meta]) => !glyphs.has(meta.glyph))
  .map(([topicId, meta]) => ({
    topicId,
    path: 'glyph',
    message: `No glyph named "${meta.glyph}". Known glyphs: ${GLYPH_NAMES.join(', ')}`,
  }));

/**
 * One share image per topic and practice set, one for the site and one for /patterns, each the
 * size share cards expect.
 */
const SHARE_IDS = [SHARE.siteId, SHARE.patternsId, ...PRACTICE_SET_IDS, ...TOPIC_IDS];
const shareImageIssues: ContentIssue[] = SHARE_IDS.flatMap((id) => {
  const file = join(SHARE_DIR, `${id}.png`);
  const fix = 'Run `bun run share-images`.';
  if (!existsSync(file)) {
    return [
      {
        topicId: id,
        path: 'share image',
        message: `public/${SHARE.folder}/${id}.png is missing. ${fix}`,
      },
    ];
  }
  const { width, height } = pngSize(readFileSync(file));
  return width === SHARE.width && height === SHARE.height
    ? []
    : [
        {
          topicId: id,
          path: 'share image',
          message: `Is ${width} × ${height}, not ${SHARE.width} × ${SHARE.height}. ${fix}`,
        },
      ];
});

const issues = [
  ...validateContent(),
  ...unregisteredFolders,
  ...unknownGlyphs,
  ...sceneIssues(TOPIC_LESSONS, SCENES),
  ...shareImageIssues,
];

if (issues.length > 0) {
  console.error(`✗ Content has ${issues.length} problem(s):\n`);
  for (const issue of issues) {
    const where = issue.path ? `${issue.topicId} › ${issue.path}` : issue.topicId;
    console.error(`  ${where}: ${issue.message}`);
  }
  process.exit(1);
}

console.log(
  `✓ ${TOPIC_IDS.length} topics valid, ${Object.keys(TOPIC_LESSONS).length} lesson(s) compiled, ` +
    `${Object.keys(TOPIC_QUIZZES).length} quiz(zes), ${PRACTICE_SET_IDS.length} practice set(s), ` +
    `the cheat sheet, ${Object.keys(TOPIC_REFERENCES).length} reference sheet(s) and ` +
    `${SHARE_IDS.length} share images checked`,
);
