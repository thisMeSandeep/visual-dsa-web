/**
 * The site's three typefaces: the only file that names a font (docs/tech-stack.md §5). next/font
 * downloads them at build time and serves them from the site, so a learner's browser never
 * contacts Google. Each family is a CSS variable on <html>; tokens.css maps the role tokens
 * (--font-sans, --font-serif, --font-mono) onto them, so swapping a typeface is a change here only.
 */
import { JetBrains_Mono, Newsreader, Schibsted_Grotesk } from 'next/font/google';

/** UI text. One variable file (400–900); tokens.css names the weights the site uses. */
const sans = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-family-sans',
  display: 'swap',
});

/**
 * Display: Home's headline, the wordmark, and the hand-written-style notes on Home's preview
 * (italic). One variable file per style with the optical-size axis, so large sizes get the
 * display cut's finer details.
 */
const serif = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-family-serif',
  display: 'swap',
});

/** Values, indices, pointers, code and counters. */
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-family-mono',
  display: 'swap',
});

/** Class names for <html>: they define the three font variables. */
export const fontVariables = `${sans.variable} ${serif.variable} ${mono.variable}`;
