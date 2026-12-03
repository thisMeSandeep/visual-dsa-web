import { SiteNav } from '@/components/site-nav';

/** Every page except the lesson player: the top bar or tab bar, and room kept for the tab bar. */
export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <SiteNav />
      <main className="pb-tab-bar-room md:pb-0">{children}</main>
    </>
  );
}
