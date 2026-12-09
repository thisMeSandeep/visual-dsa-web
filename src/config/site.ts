/** The site's name and how it describes itself: page titles, metadata and share cards (W-102). */
export const site = {
  name: 'Visual DSA',
  /**
   * Where the site lives, for canonical URLs, the sitemap and share cards: the official domain.
   * NEXT_PUBLIC_SITE_URL overrides it for a build served elsewhere, such as a staging site.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://visualdsa.site',
  /** The default page title, and the suffix of every other page's title. */
  title: 'Visual DSA',
  /** Every other page's title: `%s` is the page's own title. */
  titleTemplate: '%s – Visual DSA',
  description: 'Data structures and algorithms, step by step.',
  /** British spelling throughout the lessons (neighbour, memoisation). */
  locale: 'en_GB',
  /**
   * Share images (Open Graph and X cards): one PNG per topic and practice set, plus one for the
   * site and one for /patterns, drawn by
   * /dev/share and saved to public/<folder>/ by `bun run share-images`. The cards are laid out at
   * width ÷ scale CSS pixels (the share-card-* tokens) and captured at `scale`, so the site's
   * own type sizes come out large enough to read in a feed.
   */
  shareImage: {
    width: 1200,
    height: 630,
    scale: 2,
    folder: 'og',
    /** The site's own card, beside one per topic id and one per practice set id. */
    siteId: 'home',
    /** The Interview patterns page's card (/patterns). */
    patternsId: 'patterns',
    /** A port of its own, so capturing never collides with a running `bun run dev`. */
    capturePort: 3100,
  },
  /** Who made the site, credited in the footer with a link to their X profile. */
  author: {
    name: 'Sandeep Singh',
    /** Their X handle, shown in the footer and set as the share cards' creator. */
    xHandle: '@DevSandeepSingh',
    xUrl: 'https://x.com/DevSandeepSingh',
  },
} as const;
