import { Sparkle, Squiggle } from '@/components/hand-drawn';
import { Icon } from '@/components/icon';
import { SiteMark } from '@/components/site-nav';
import { TopicArt } from '@/components/topic-art';
import { CATEGORY_SOFT_CLASS, CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { config } from '@/config';
import { TOPICS } from '@/content/registry';
import { CATEGORY_LABELS, type TopicMeta } from '@/content/schema';

const { siteId } = config.site.shareImage;

/** The order of a sort in progress: the biggest, 8, has already reached its place at the end. */
const TILES = [2, 5, 3, 6, 1, 8];

/** The site's card: the hero in miniature, on its blue, with a sort under way. */
function SiteCard() {
  return (
    <article
      data-share-id={siteId}
      className="flex h-share-card-h w-share-card-w flex-col justify-between bg-hero-sky p-9 text-on-image"
    >
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2">
          <SiteMark className="size-6" />
          <span className="text-body font-bold tracking-tight">{config.site.name}</span>
        </p>
        <p className="glass flex items-center gap-1.5 rounded-full border-hairline border-glass-line px-3 py-1 text-label font-medium">
          <Icon name="done" size="xs" tone="hero-highlight" />
          Completely free, forever
        </p>
      </div>
      <h1 className="relative text-display leading-headline font-bold text-balance">
        <Sparkle className="absolute -top-5 -left-5 size-6 text-hero-highlight" />
        Learn data structures and algorithms,{' '}
        <span className="relative inline-block text-hero-highlight">
          step by step
          <Squiggle className="absolute inset-x-0 -bottom-1 h-2.5 w-full" />
        </span>
      </h1>
      <div className="flex items-center justify-between gap-6">
        <ol className="flex gap-1.5">
          {TILES.map((value, position) => (
            <li
              key={value}
              className={`flex size-9 items-center justify-center rounded-lg border-control text-value font-bold ${
                position === TILES.length - 1
                  ? 'border-on-image bg-on-image text-on-image-ink'
                  : 'glass border-glass-line'
              }`}
            >
              {value}
            </li>
          ))}
        </ol>
        <p className="text-label font-medium text-on-image-2">
          {TOPICS.length} topics, from arrays to graphs
        </p>
      </div>
    </article>
  );
}

/** A topic's card: what it is on the left, its drawing on its group's colour on the right. */
function TopicCard({ topic }: { topic: TopicMeta }) {
  return (
    <article
      data-share-id={topic.id}
      className="grid h-share-card-h w-share-card-w grid-cols-2 bg-background text-ink"
    >
      <div className="flex flex-col justify-between p-8">
        <p className="flex items-center gap-2">
          <SiteMark className="size-5" />
          <span className="text-body-sm font-bold tracking-tight">{config.site.name}</span>
        </p>
        <div className="flex flex-col gap-2">
          <p
            className={`flex items-center gap-1.5 text-label font-medium ${CATEGORY_TEXT_CLASS[topic.category]}`}
          >
            <Icon name={`cat-${topic.category}`} size="xs" weight="duotone" />
            {CATEGORY_LABELS[topic.category]}
          </p>
          <h1 className="text-title font-bold text-balance">{topic.title}</h1>
          <p className="line-clamp-3 text-body-sm text-pretty text-ink-2">{topic.summary}</p>
        </div>
        <p className="text-label text-muted">Free lesson, sandbox and quiz</p>
      </div>
      <div
        className={`flex items-center justify-center p-6 ${CATEGORY_SOFT_CLASS[topic.category]}`}
      >
        <div className="aspect-8/5 w-full">
          <TopicArt topicId={topic.id} category={topic.category} glyph={topic.glyph} />
        </div>
      </div>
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
      {TOPICS.map((topic) => (
        <TopicCard key={topic.id} topic={topic} />
      ))}
    </main>
  );
}
