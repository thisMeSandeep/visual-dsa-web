'use client';

import { IconButton, IconLink } from '@/components/icon-button';
import { Menu, MenuItem, MenuLink, MenuRadioGroup, MenuSeparator } from '@/components/menu';
import { HomeLink } from '@/components/site-nav';
import { config } from '@/config';
import type { TopicMeta } from '@/content/schema';

const SPEEDS = config.player.speeds.map((value) => ({ value, label: `${value}×` }));
const keys = config.shortcuts;

export type LessonTopBarProps = {
  topic: TopicMeta;
  chapterTitle: string;
  /** Leave out while the player is loading: only the home link and the title show. */
  player?: {
    speed: number;
    onSpeed: (speed: number) => void;
    chaptersOpen: boolean;
    onChapters: () => void;
    /** The link to this step was just copied: the button shows a tick. */
    copied: boolean;
    onCopyLink: () => void;
    onShortcuts: () => void;
    onReference: () => void;
    /** Left out when the topic has no code. */
    code?: { open: boolean; onToggle: () => void };
  };
};

/**
 * The site's mark (Home), the topic and chapter, then the lesson's actions. Below `md` only chapters stays out;
 * speed, reference, sandbox and practice move into "More".
 */
export function LessonTopBar({ topic, chapterTitle, player }: LessonTopBarProps) {
  const base = `/topic/${topic.id}`;
  const links = [
    { href: `${base}/play`, icon: 'random', label: 'Sandbox' },
    { href: `${base}/practice`, icon: 'practice', label: 'Practice' },
  ] as const;
  return (
    <header className="flex h-top-bar shrink-0 items-center gap-1 border-b-hairline border-line px-2">
      <HomeLink />
      <div className="min-w-0 flex-1 px-1">
        <h1 className="truncate text-body font-bold">{topic.title}</h1>
        <p className="min-h-5 truncate text-label text-muted">{chapterTitle}</p>
      </div>
      {player ? (
        <>
          <div className="hidden items-center gap-1 md:flex">
            {player.code ? (
              <IconButton
                icon="code"
                label={player.code.open ? 'Hide code' : 'Show code'}
                shortcut={keys.code.label}
                active={player.code.open}
                onClick={player.code.onToggle}
              />
            ) : null}
            <Menu
              label="Playback speed"
              shortcut={`${keys.slower.label} ${keys.faster.label}`}
              trigger={
                <button
                  type="button"
                  aria-label={`Playback speed, ${player.speed}×`}
                  className="pressable tint inline-flex h-11 min-w-11 items-center justify-center rounded-full px-2.5 font-mono text-value font-medium tabular-nums"
                >
                  {player.speed}×
                </button>
              }
            >
              <MenuRadioGroup
                label="Speed"
                value={player.speed}
                options={SPEEDS}
                onChange={player.onSpeed}
              />
            </Menu>
            <IconButton
              icon="reference"
              label="Reference sheet"
              shortcut={keys.reference.label}
              onClick={player.onReference}
            />
            {links.map((link) => (
              <IconLink key={link.href} {...link} />
            ))}
            <IconButton
              icon={player.copied ? 'done' : 'link'}
              label={player.copied ? 'Link copied' : 'Copy link to this step'}
              onClick={player.onCopyLink}
            />
            <IconButton
              icon="shortcuts"
              label="Keyboard shortcuts"
              shortcut={keys.help.label}
              onClick={player.onShortcuts}
            />
          </div>
          <IconButton
            icon="chapters"
            label="Chapters"
            shortcut={keys.chapters.label}
            active={player.chaptersOpen}
            onClick={player.onChapters}
          />
          <div className="md:hidden">
            <Menu label="More" trigger={<IconButton icon="more" label="More" tooltip={false} />}>
              <MenuRadioGroup
                label="Speed"
                value={player.speed}
                options={SPEEDS}
                onChange={player.onSpeed}
              />
              <MenuSeparator />
              {player.code ? (
                <MenuItem icon="code" onSelect={player.code.onToggle}>
                  {player.code.open ? 'Hide code' : 'Show code'}
                </MenuItem>
              ) : null}
              <MenuItem icon="reference" onSelect={player.onReference}>
                Reference sheet
              </MenuItem>
              {links.map((link) => (
                <MenuLink key={link.href} href={link.href} icon={link.icon}>
                  {link.label}
                </MenuLink>
              ))}
              <MenuSeparator />
              <MenuItem icon="link" onSelect={player.onCopyLink}>
                Copy link to this step
              </MenuItem>
              <MenuItem icon="shortcuts" onSelect={player.onShortcuts}>
                Keyboard shortcuts
              </MenuItem>
            </Menu>
          </div>
        </>
      ) : null}
    </header>
  );
}
