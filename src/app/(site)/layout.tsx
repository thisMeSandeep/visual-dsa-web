import { SiteNav } from '@/components/site-nav';

/** Every page outside the focused flows (lesson, sandbox, quiz): the site's top bar. */
export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <SiteNav />
      <main>{children}</main>
    </>
  );
}
