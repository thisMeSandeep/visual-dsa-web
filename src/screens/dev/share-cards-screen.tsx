import { Icon } from '@/components/icon';
import { SiteMark } from '@/components/site-nav';
import { TopicArt } from '@/components/topic-art';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { RichText } from '@/components/rich-text';
import { config } from '@/config';
import { cheatSheet } from '@/content/patterns/cheat-sheet';
import { PRACTICE_SETS } from '@/content/practice-sets';
import { answerOf, choicesOf } from '@/content/quiz';
import { getTopicMeta, PATTERN_TOPICS, TOPICS } from '@/content/registry';
import {
  CATEGORY_BLURBS,
  CATEGORY_LABELS,
  type PracticeSet,
  type TopicMeta,
} from '@/content/schema';

const { siteId, patternsId } = config.site.shareImage;

/** A bubble sort in progress, as on Home's preview: 3 and 6 being compared, 8 settled at the end. */
const TILES = [
  { value: '2', tone: 'idle' },
  { value: '5', tone: 'idle' },
  { value: '3', tone: 'compare' },
  { value: '6', tone: 'compare' },
  { value: '1', tone: 'idle' },
  { value: '8', tone: 'sorted' },
] as const;

const TILE_TONES = {
  idle: 'border-ink bg-surface-raised text-ink',
  compare: 'border-signal bg-signal-soft text-signal-ink',
  sorted: 'border-success bg-success-soft text-success-ink',
} as const;

/** How many of a topic's "How it scales" rows fit under its drawing. */
const SCALE_ROWS = 2;
/** How many cheat sheet rows fit on the /patterns card. */
const SHEET_ROWS = 4;

/** The mark and the serif wordmark, as in the top bar. */
function Wordmark() {
  return (
    <p className="flex items-center gap-2 text-ink">
      <SiteMark className="size-7" />
      <span className="font-serif text-wordmark">{config.site.name}</span>
    </p>
  );
}

/** The site's card: Home's paper hero in miniature, with the preview's sort under way. */
function SiteCard() {
  return (
    <article
      data-share-id={siteId}
      className="hero-mist flex h-share-card-h w-share-card-w flex-col justify-between p-9 text-ink"
    >
      <div className="flex items-center justify-between">
        <Wordmark />
        <p className="flex items-center gap-1.5 rounded-full border-hairline border-line-strong bg-surface-raised/60 py-1 pr-3 pl-1.5 text-label text-ink-2">
          <Icon name="included" size="xs" weight="fill" tone="success" />
          Free forever, no account needed
        </p>
      </div>
      <h1 className="max-w-md font-serif text-display text-balance">
        Learn data structures and algorithms, step by step.
      </h1>
      <div className="flex items-end justify-between gap-6">
        <div className="rounded-xl border-hairline border-line bg-surface-raised px-4 pt-3 pb-4">
          <div className="grid grid-cols-6 gap-1.5">
            <p className="col-span-2 col-start-3 flex justify-center pb-1.5 font-serif text-label whitespace-nowrap text-signal-ink italic">
              comparing these two
            </p>
            {TILES.map(({ value, tone }) => (
              <span
                key={value}
                className={`row-start-2 flex size-9 items-center justify-center rounded-md border-control font-mono text-value font-medium ${TILE_TONES[tone]}`}
              >
                {value}
              </span>
            ))}
          </div>
        </div>
        <p className="pb-1 text-body-sm whitespace-nowrap text-ink-2">
          {TOPICS.length} topics, from arrays to interview patterns
        </p>
      </div>
    </article>
  );
}

/**
 * A topic's card, like its page: on the paper, the part and the serif title on the left, and the
 * topic's drawing on a sheet on the right with the first rows of how it scales.
 */
function TopicCard({ topic }: { topic: TopicMeta }) {
  return (
    <article
      data-share-id={topic.id}
      className="grid h-share-card-h w-share-card-w grid-cols-2 items-center gap-2 bg-hero-paper p-7 text-ink"
    >
      <div className="flex h-full flex-col justify-between pr-4">
        <Wordmark />
        <div className="flex flex-col gap-2.5">
          <p
            className={`flex items-center gap-1.5 text-label font-medium ${CATEGORY_TEXT_CLASS[topic.category]}`}
          >
            <Icon name={`cat-${topic.category}`} size="xs" weight="duotone" />
            {CATEGORY_LABELS[topic.category]}
          </p>
          <h1 className="font-serif text-title text-balance">{topic.title}</h1>
          <p className="line-clamp-3 text-body-sm text-pretty text-ink-2">{topic.summary}</p>
        </div>
        <p className="text-label text-muted">Free lesson, sandbox and quiz</p>
      </div>
      <figure className="flex flex-col rounded-sheet border-hairline border-line bg-surface-raised p-2.5">
        <div className="aspect-8/5 rounded-lg bg-background p-3">
          <TopicArt topicId={topic.id} category={topic.category} glyph={topic.glyph} />
        </div>
        <dl className="flex flex-col divide-y divide-line px-2 pt-1">
          {topic.complexity.slice(0, SCALE_ROWS).map((item) => (
            <div key={item.label} className="flex items-baseline justify-between gap-4 py-1.5">
              <dt className="text-label text-ink-2">{item.label}</dt>
              <dd className="font-mono text-index font-medium whitespace-nowrap text-ink">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </figure>
    </article>
  );
}

/** The patterns' label, as on a pattern topic's card. */
function PatternsLabel() {
  return (
    <p
      className={`flex items-center gap-1.5 text-label font-medium ${CATEGORY_TEXT_CLASS.patterns}`}
    >
      <Icon name="cat-patterns" size="xs" weight="duotone" />
      {CATEGORY_LABELS.patterns}
    </p>
  );
}

/** /patterns' card: the page's title and blurb, and the first rows of its cheat sheet. */
function PatternsCard() {
  const rows = cheatSheet[0]!.rows.slice(0, SHEET_ROWS);
  return (
    <article
      data-share-id={patternsId}
      className="grid h-share-card-h w-share-card-w grid-cols-2 items-center gap-2 bg-hero-paper p-7 text-ink"
    >
      <div className="flex h-full flex-col justify-between pr-4">
        <Wordmark />
        <div className="flex flex-col gap-2.5">
          <PatternsLabel />
          <h1 className="font-serif text-title text-balance">
            The clues that point to each pattern
          </h1>
          <p className="line-clamp-3 text-body-sm text-pretty text-ink-2">
            {CATEGORY_BLURBS.patterns}
          </p>
        </div>
        <p className="text-label text-muted">
          {PATTERN_TOPICS.length} patterns, a quiz and a cheat sheet
        </p>
      </div>
      <figure className="flex flex-col rounded-sheet border-hairline border-line bg-surface-raised p-2.5">
        <dl className="flex flex-col divide-y divide-line px-2">
          {rows.map((row) => (
            <div key={row.clue} className="flex flex-col gap-0.5 py-2">
              <dt className="text-label text-ink-2">
                <RichText text={row.clue} />
              </dt>
              <dd className="flex items-baseline justify-between gap-3 text-label">
                <span className="font-medium text-ink">{getTopicMeta(row.topicId)?.title}</span>
                <span className="font-mono text-index text-muted">{row.cost}</span>
              </dd>
            </div>
          ))}
        </dl>
      </figure>
    </article>
  );
}

/** A practice set's card: its title and summary, and its first question, answered. */
function PracticeSetCard({ set }: { set: PracticeSet }) {
  const [question] = set.questions;
  const answer = question ? answerOf(question) : undefined;
  return (
    <article
      data-share-id={set.id}
      className="grid h-share-card-h w-share-card-w grid-cols-2 items-center gap-2 bg-hero-paper p-7 text-ink"
    >
      <div className="flex h-full flex-col justify-between pr-4">
        <Wordmark />
        <div className="flex flex-col gap-2.5">
          <PatternsLabel />
          <h1 className="font-serif text-title text-balance">{set.title}</h1>
          <p className="line-clamp-3 text-body-sm text-pretty text-ink-2">{set.summary}</p>
        </div>
        <p className="text-label text-muted">Free, {set.questions.length} questions</p>
      </div>
      {question ? (
        <figure className="flex flex-col gap-2.5 rounded-sheet border-hairline border-line bg-surface-raised p-4">
          <p className="text-body-sm font-medium text-pretty text-ink">{question.prompt}</p>
          <ul className="flex flex-col gap-1.5">
            {choicesOf(question).map((choice) => (
              <li
                key={choice.id}
                className={`rounded-md border-hairline px-2.5 py-1.5 text-label ${
                  choice.id === answer
                    ? 'border-success bg-success-soft font-medium text-success-ink'
                    : 'border-line text-ink-2'
                }`}
              >
                {choice.text}
              </li>
            ))}
          </ul>
        </figure>
      ) : null}
    </article>
  );
}

/**
 * Dev page: every share image, laid out at half size. `bun run share-images` captures each
 * card at 2× into public/og/ (config.site.shareImage), in the light theme.
 */
export function ShareCardsScreen() {
  return (
    <main className="flex flex-col items-start gap-6 p-6">
      <SiteCard />
      <PatternsCard />
      {Object.values(PRACTICE_SETS).map((set) => (
        <PracticeSetCard key={set.id} set={set} />
      ))}
      {TOPICS.map((topic) => (
        <TopicCard key={topic.id} topic={topic} />
      ))}
    </main>
  );
}
