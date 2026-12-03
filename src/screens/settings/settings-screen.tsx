'use client';

import { useState, type ReactNode } from 'react';

import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Icon } from '@/components/icon';
import type { IconName } from '@/components/icons';
import { OverMeadow } from '@/components/meadow-backdrop';
import { SegmentedControl, type SegmentOption } from '@/components/segmented-control';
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

/** Why nothing is being saved, when that's the case. */
const STORAGE_PROBLEMS: Record<Exclude<StorageStatus, 'saving'>, string> = {
  unavailable:
    'This browser isn’t letting the site save anything, so your settings and progress last only until you close this tab. This happens when site data is blocked, or in some private windows. Allow site data for this site to keep them.',
  full: 'This browser’s storage for the site is full, so your latest changes last only until you close this tab. Freeing space, for example by clearing other sites’ data, lets saving resume.',
};

/** A group of settings laid on the meadow: its icon and name, then rows divided by rules. */
function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: IconName;
  children: ReactNode;
}) {
  const id = `settings-${icon}`;
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h2 id={id} className="flex items-center gap-3 py-4 text-headline">
        <span className="text-primary">
          <Icon name={icon} size="md" weight="duotone" />
        </span>
        {title}
      </h2>
      <div className="flex flex-col divide-y divide-line border-t-hairline border-line">
        {children}
      </div>
    </section>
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
      className={`flex flex-col gap-3 py-5 ${stacked ? '' : 'md:flex-row md:items-center md:justify-between md:gap-8'}`}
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
    <OverMeadow className="min-h-svh">
      <div className="mx-auto flex w-full max-w-form flex-col gap-8 px-6 pt-28 pb-16 sm:px-10 md:pt-36 md:pb-24">
        <header className="flex flex-col gap-2">
          <h1 className="text-title">Settings</h1>
          <p className="text-body text-ink-2">
            Saved in this browser and used on every lesson. Nothing is sent anywhere.
          </p>
        </header>
        {/* Saved values exist only in the browser: render them after hydration. */}
        {mounted ? <SettingsForm /> : null}
      </div>
    </OverMeadow>
  );
}

function SettingsForm() {
  const settings = useSettings();
  const clearProgress = useProgress((state) => state.clearProgress);
  const storage = useStorageStatus();
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  return (
    <>
      <Section title="Appearance" icon="appearance">
        <Row label="Theme" detail="System follows your device’s light or dark mode.">
          <SegmentedControl
            frosted
            label="Theme"
            options={THEME_OPTIONS}
            value={settings.theme}
            onChange={settings.setTheme}
          />
        </Row>
        <Row label="Accent" detail={ACCENT_LABELS[settings.accent]}>
          <AccentPicker value={settings.accent} onChange={settings.setAccent} />
        </Row>
      </Section>

      <Section title="Lessons" icon="learn">
        <Row label="Code language" detail="The code panel opens in this language." stacked>
          <SegmentedControl
            frosted
            label="Code language"
            options={LANGUAGE_OPTIONS}
            value={settings.codeLanguage}
            onChange={settings.setCodeLanguage}
            wrap
          />
        </Row>
        <Row label="Playback speed" detail="Lessons start at this speed." stacked>
          <SegmentedControl
            frosted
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

      <Section title="Motion" icon="motion">
        <Row
          label="Reduce motion"
          detail="Steps fade instead of moving. System follows your device’s setting."
        >
          <SegmentedControl
            frosted
            label="Reduce motion"
            options={MOTION_OPTIONS}
            value={settings.reducedMotion}
            onChange={settings.setReducedMotion}
          />
        </Row>
      </Section>

      <div className="flex flex-col gap-4 border-t-hairline border-line py-5">
        {storage === 'saving' ? null : (
          <p
            role="alert"
            className="flex gap-3 rounded-lg bg-signal-soft p-4 text-body-sm text-ink"
          >
            <Icon name="predict" tone="signal-ink" size="sm" className="mt-0.5" />
            {STORAGE_PROBLEMS[storage]}
          </p>
        )}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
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
            variant="frost"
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
      </div>
    </>
  );
}
