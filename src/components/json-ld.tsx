import { jsonLdText } from '@/content/seo';

/** schema.org structured data for search engines, in the page's HTML (W-103). */
export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />
  );
}
