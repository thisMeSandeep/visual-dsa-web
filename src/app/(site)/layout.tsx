import { SiteFooter } from '@/components/site-footer';
import { SiteNav } from '@/components/site-nav';
import { PATTERN_TOPIC_IDS } from '@/content/registry';

/**
 * Every page outside the focused flows (lesson, sandbox, quiz): the site's top bar and footer.
 * The page fills at least the screen, so a short page keeps the footer at the bottom.
 */
export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteNav patternTopicIds={PATTERN_TOPIC_IDS} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
