'use client';

import { useState, type ReactNode } from 'react';

import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Icon } from '@/components/icon';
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-headline font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** A setting's name and a muted line about it, above its control. */
function Row({ label, detail, children }: { label: string; detail: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <p className="text-body text-ink">{label}</p>
        <p className="text-label text-muted">{detail}</p>
      </div>
      {children}
    </div>
  );
}

/** Settings (F-1101–F-1104) and "Your data" (F-1001). */
export function SettingsScreen() {
  const mounted = useMounted();
  return (
    <div className="mx-auto flex max-w-prose flex-col gap-10 px-6 py-10">
      <h1 className="text-title font-bold">Settings</h1>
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
    <>
      <Section title="Appearance">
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
      </Section>

      <Section title="Lessons">
        <Row label="Code language" detail="The code panel opens in this language.">
          <SegmentedControl
            label="Code language"
            options={LANGUAGE_OPTIONS}
            value={settings.codeLanguage}
            onChange={settings.setCodeLanguage}
            wrap
          />
        </Row>
        <Row label="Playback speed" detail="Lessons start at this speed.">
          <SegmentedControl
            label="Playback speed"
            options={SPEED_OPTIONS}
            value={settings.defaultSpeed}
            onChange={settings.setDefaultSpeed}
            wrap
          />
        </Row>
        <Switch
          label="Progress bar"
          description="Show the step scrubber under the canvas."
          checked={settings.showScrubber}
          onCheckedChange={settings.setShowScrubber}
        />
      </Section>

      <Section title="Motion">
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

      <Section title="Your data">
        {storage === 'saving' ? null : (
          <p
            role="alert"
            className="flex gap-3 rounded-lg bg-signal-soft p-4 text-body-sm text-ink"
          >
            <Icon name="predict" tone="signal-ink" size="sm" className="mt-0.5" />
            {STORAGE_PROBLEMS[storage]}
          </p>
        )}
        <div className="flex flex-col gap-3 text-body text-ink-2">
          <p>
            Your settings and progress are saved in this browser, on this device. There’s no
            account, and nothing is sent anywhere.
          </p>
          <p>A browser can delete them:</p>
          <ul className="flex list-disc flex-col gap-1 pl-6">
            <li>when you clear its browsing data or this site’s data;</li>
            <li>when a private window closes;</li>
            <li>in Safari, after 7 days of using Safari without visiting this site.</li>
          </ul>
        </div>
        <div className="flex flex-col items-start gap-3">
          <Button
            label="Clear all progress"
            variant="tinted"
            onClick={() => {
              setCleared(false);
              setConfirming(true);
            }}
          />
          <p role="status" className="text-label text-success-ink">
            {cleared ? 'Progress cleared.' : ''}
          </p>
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
    </>
  );
}
