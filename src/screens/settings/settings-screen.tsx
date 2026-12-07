'use client';

import { useState, type ReactNode } from 'react';

import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Icon } from '@/components/icon';
import type { IconName } from '@/components/icons';
import { PinnedSection } from '@/components/pinned-section';
import { SegmentedControl, type SegmentOption } from '@/components/segmented-control';
import { ProgressBar } from '@/components/progress-bar';
import { Switch } from '@/components/switch';
import { config, type CodeLanguage, type ReducedMotionChoice, type ThemeChoice } from '@/config';
import { useMounted } from '@/hooks/use-mounted';
import { useStorageStatus } from '@/hooks/use-storage-status';
import { useProgress } from '@/stores/progress';
import { useSettings } from '@/stores/settings';
import type { StorageStatus } from '@/stores/storage';
import { CODE_LANGUAGE_LABELS } from '@/viz/code-panel/labels';

import { ACCENT_LABELS, AccentPicker } from './accent-picker';

const THEME_OPTIONS: readonly SegmentOption<ThemeChoice>[] = [
  { value: 'system', label: 'System', icon: 'theme-system' },
  { value: 'light', label: 'Light', icon: 'theme-light' },
  { value: 'dark', label: 'Dark', icon: 'theme-dark' },
];

const LANGUAGE_OPTIONS: readonly SegmentOption<CodeLanguage>[] = config.app.codeLanguages.map(
  (language) => ({ value: language, label: CODE_LANGUAGE_LABELS[language] }),
);

const SPEED_OPTIONS: readonly SegmentOption<number>[] = config.player.speeds.map((speed) => ({
  value: speed,
  label: `${speed}×`,
}));

const MOTION_OPTIONS: readonly SegmentOption<ReducedMotionChoice>[] = [
  { value: 'system', label: 'System' },
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
];

/** The preview's row: two being compared, one settled, the rest waiting. */
const PREVIEW_TILES = [
  { value: '2', tone: 'border-ink bg-surface-raised text-ink' },
  { value: '6', tone: 'border-signal bg-signal-soft text-signal-ink' },
  { value: '3', tone: 'border-signal bg-signal-soft text-signal-ink' },
  { value: '8', tone: 'border-success bg-success-soft text-success-ink' },
] as const;
/** How far along the preview's step bar is: matches its "4 / 10". */
// eslint-disable-next-line no-restricted-syntax -- part of a picture, not a setting anyone tunes
const PREVIEW_PROGRESS = 0.4;

/** Why nothing is being saved, when that's the case. */
const STORAGE_PROBLEMS: Record<Exclude<StorageStatus, 'saving'>, string> = {
  unavailable:
    'This browser isn’t letting the site save anything, so your settings and progress last only until you close this tab. This happens when site data is blocked, or in some private windows. Allow site data for this site to keep them.',
  full: 'This browser’s storage for the site is full, so your latest changes last only until you close this tab. Freeing space, for example by clearing other sites’ data, lets saving resume.',
};

/**
 * A group of settings in the site's editorial layout: its icon (in the accent) and serif name
 * pinned on the left with a line about what the group is for, its rows on the right, divided by
 * rules.
 */
function Section({
  id,
  title,
  icon,
  about,
  children,
}: {
  id: string;
  title: string;
  icon: IconName;
  about: string;
  children: ReactNode;
}) {
  return (
    <PinnedSection
      id={`settings-${id}`}
      title={title}
      icon={
        <span className="text-primary">
          <Icon name={icon} size="md" weight="duotone" />
        </span>
      }
      aside={<p className="max-w-prose text-body-sm text-pretty text-ink-2">{about}</p>}
    >
      <div className="flex flex-col divide-y divide-line">{children}</div>
    </PinnedSection>
  );
}

/**
 * A setting's name and a muted line about it, with its control: beside them on wide screens,
 * below them when `stacked` (controls with many options) or on a phone.
 */
function Row({
  label,
  detail,
  stacked = false,
  children,
}: {
  label: string;
  detail: string;
  stacked?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-3 py-5 first:pt-0 ${stacked ? '' : 'md:flex-row md:items-center md:justify-between md:gap-8'}`}
    >
      <div className="flex flex-col gap-0.5">
        <p className="text-body text-ink">{label}</p>
        <p className="text-label text-muted">{detail}</p>
      </div>
      <div className={stacked ? '' : 'md:w-80 md:shrink-0'}>{children}</div>
    </div>
  );
}

/** Settings (F-1101–F-1104) and "Your data" (F-1001). */
export function SettingsScreen() {
  const mounted = useMounted();
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-10 px-4 pt-12 pb-16 sm:px-6 md:gap-14 md:pt-16 md:pb-24">
      <header className="flex max-w-prose flex-col gap-3">
        <h1 className="font-serif text-masthead-sm">Settings</h1>
        <p className="text-body text-pretty text-ink-2 md:text-caption">
          How lessons look and play. Your choices are saved in this browser and apply on every page.
        </p>
      </header>
      {/* Saved values exist only in the browser: render them after hydration. */}
      {mounted ? <SettingsForm /> : null}
    </div>
  );
}

function SettingsForm() {
  const settings = useSettings();
  const clearProgress = useProgress((state) => state.clearProgress);
  const storage = useStorageStatus();
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  return (
    <div className="flex flex-col">
      <Section
        id="appearance"
        title="Appearance"
        icon="appearance"
        about="Light or dark, and the colour of buttons, links and progress."
      >
        <Row label="Theme" detail="System follows your device’s light or dark mode.">
          <SegmentedControl
            label="Theme"
            options={THEME_OPTIONS}
            value={settings.theme}
            onChange={settings.setTheme}
          />
        </Row>
        <Row label="Accent" detail={ACCENT_LABELS[settings.accent]}>
          <AccentPicker value={settings.accent} onChange={settings.setAccent} />
        </Row>
        <Row label="Preview" detail="A lesson’s colours with these choices." stacked>
          <AppearancePreview />
        </Row>
      </Section>

      <Section
        id="lessons"
        title="Lessons"
        icon="learn"
        about="How every lesson opens: its code, its speed and its step bar."
      >
        <Row label="Code language" detail="The code panel opens in this language." stacked>
          <SegmentedControl
            label="Code language"
            options={LANGUAGE_OPTIONS}
            value={settings.codeLanguage}
            onChange={settings.setCodeLanguage}
            wrap
          />
        </Row>
        <Row label="Playback speed" detail="Lessons start at this speed." stacked>
          <SegmentedControl
            label="Playback speed"
            options={SPEED_OPTIONS}
            value={settings.defaultSpeed}
            onChange={settings.setDefaultSpeed}
            wrap
          />
        </Row>
        <Switch
          className="py-4"
          label="Progress bar"
          description="Show the step scrubber under the canvas."
          checked={settings.showScrubber}
          onCheckedChange={settings.setShowScrubber}
        />
      </Section>

      <Section
        id="motion"
        title="Motion"
        icon="motion"
        about="How much the canvas moves between steps."
      >
        <Row
          label="Reduce motion"
          detail="Steps fade instead of moving. System follows your device’s setting."
        >
          <SegmentedControl
            label="Reduce motion"
            options={MOTION_OPTIONS}
            value={settings.reducedMotion}
            onChange={settings.setReducedMotion}
          />
        </Row>
      </Section>

      <Section
        id="data"
        title="Your data"
        icon="progress"
        about="Everything is kept in this browser. There are no accounts, and nothing is sent anywhere."
      >
        {storage === 'saving' ? null : (
          <p
            role="alert"
            className="flex gap-3 rounded-lg bg-signal-soft p-4 text-body-sm text-ink"
          >
            <Icon name="predict" tone="signal-ink" size="sm" className="mt-0.5" />
            {STORAGE_PROBLEMS[storage]}
          </p>
        )}
        <div className="flex flex-col gap-3 py-5 first:pt-0 md:flex-row md:items-center md:justify-between md:gap-8">
          <div className="flex flex-col gap-0.5">
            <p className="text-body text-ink">Progress</p>
            <p role="status" className="text-label text-muted">
              {cleared
                ? 'Progress cleared.'
                : 'Finished chapters, saved positions, quiz scores and the revise list.'}
            </p>
          </div>
          <Button
            label="Clear all progress"
            variant="secondary"
            className="self-start md:self-auto"
            onClick={() => {
              setCleared(false);
              setConfirming(true);
            }}
          />
        </div>
        <Dialog
          open={confirming}
          onOpenChange={setConfirming}
          title="Clear all progress?"
          description="This removes finished chapters, saved positions, quiz scores and the revise list from this browser. Your settings stay. It can’t be undone."
        >
          <div className="flex gap-3">
            <Button
              label="Cancel"
              variant="neutral"
              className="flex-1"
              onClick={() => setConfirming(false)}
            />
            <Button
              label="Clear progress"
              className="flex-1"
              onClick={() => {
                clearProgress();
                setConfirming(false);
                setCleared(true);
              }}
            />
          </div>
        </Dialog>
      </Section>
    </div>
  );
}

/**
 * A slice of a lesson in the chosen theme and accent: tiles in the canvas's paint (compared,
 * settled), the play button and the step bar, which take the accent. Decoration: the controls
 * above say what's chosen.
 */
function AppearancePreview() {
  return (
    <div
      aria-hidden
      className="flex flex-wrap items-center gap-x-8 gap-y-5 rounded-xl border-hairline border-line bg-background p-5"
    >
      <div className="flex gap-2">
        {PREVIEW_TILES.map(({ value, tone }) => (
          <span
            key={value}
            className={`flex size-10 items-center justify-center rounded-lg border-control font-mono text-value font-medium ${tone}`}
          >
            {value}
          </span>
        ))}
      </div>
      <div className="flex min-w-48 flex-1 items-center gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
          <Icon name="play" size="xs" weight="fill" />
        </span>
        <ProgressBar value={PREVIEW_PROGRESS} className="flex-1" />
        <span className="font-mono text-index text-muted">4 / 10</span>
      </div>
    </div>
  );
}
