/** The site's name and how it describes itself: page titles, metadata and share cards (W-102). */
export const site = {
  name: 'Visual DSA',
  /** The default page title, and the suffix of every other page's title. */
  title: 'Visual DSA',
  /** Every other page's title: `%s` is the page's own title. */
  titleTemplate: '%s – Visual DSA',
  description: 'Data structures and algorithms, step by step.',
  /** Who made the site, credited in the footer with a link to their X profile. */
  author: {
    name: 'Sandeep Singh',
    /** Placeholder: swap in the real profile URL. */
    xUrl: 'https://x.com/your-handle',
  },
} as const;
