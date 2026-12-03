/**
 * The site's two typefaces: the only file that names a font (docs/tech-stack.md §5). next/font
 * downloads them at build time and serves them from the site, so a learner's browser never
 * contacts Google. Each family is a CSS variable on <html>; tokens.css maps the role tokens
 * (--font-sans, --font-mono) onto them, so swapping a typeface is a change here only.
 */
import { JetBrains_Mono, Schibsted_Grotesk } from 'next/font/google';

/** UI text. One variable file (400–900); tokens.css names the weights the site uses. */
const sans = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-family-sans',
  display: 'swap',
});

/** Values, indices, pointers, code and counters. */
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-family-mono',
  display: 'swap',
});

/** Class names for <html>: they define the two font variables. */
export const fontVariables = `${sans.variable} ${mono.variable}`;
