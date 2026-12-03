'use client';

import { useState } from 'react';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Dialog, SidePanel } from '@/components/dialog';
import { FeedbackPanel } from '@/components/feedback-panel';
import { IconButton } from '@/components/icon-button';
import { OptionTile, type OptionState } from '@/components/option-tile';
import { ProgressBar, SegmentedProgress } from '@/components/progress-bar';
import { QuizCard } from '@/components/quiz-card';
import { Scrubber } from '@/components/scrubber';
import { SegmentedControl } from '@/components/segmented-control';
import { StatStrip } from '@/components/stat-strip';
import { Switch } from '@/components/switch';
import { TextField } from '@/components/text-field';
import { TopicCard } from '@/components/topic-card';
import { config, type ThemeChoice } from '@/config';
import { TOPICS } from '@/content/registry';
import { useSettings } from '@/stores/settings';

import { Section } from './section';

const THEME_ICONS = { system: 'theme-system', light: 'theme-light', dark: 'theme-dark' } as const;
const STATES: OptionState[] = ['idle', 'correct', 'wrong', 'faded'];

/** A real topic's card fields, so every card shows its own drawing. */
function topic(id: string) {
  const meta = TOPICS.find((candidate) => candidate.id === id)!;
  return { topicId: meta.id, title: meta.title, glyph: meta.glyph, category: meta.category };
}

/** Every shared component in every state, for review in both themes. */
export function ComponentsScreen() {
  const theme = useSettings((state) => state.theme);
  const setTheme = useSettings((state) => state.setTheme);
  const reducedMotion = useSettings((state) => state.reducedMotion);
  const setReducedMotion = useSettings((state) => state.setReducedMotion);
  const [playing, setPlaying] = useState(false);
  const [bookmarked, setBookmarked] = useState(true);
  const [sound, setSound] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [value, setValue] = useState('42');
  const [panelOpen, setPanelOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  const invalid = value !== '' && !/^-?\d+$/.test(value);

  return (
    <main className="mx-auto flex max-w-content flex-col gap-10 px-6 py-10 text-ink">
      <header className="flex flex-col gap-4">
        <h1 className="text-title">Components</h1>
        <SegmentedControl
          label="Theme"
          value={theme}
          onChange={(next: ThemeChoice) => setTheme(next)}
          options={config.settings.themes.map((choice) => ({
            value: choice,
            label: choice[0]!.toUpperCase() + choice.slice(1),
            icon: THEME_ICONS[choice],
          }))}
          className="max-w-prose"
        />
        <Switch
          label="Reduce motion"
          description="Presses fade instead of shrinking; panels fade instead of sliding."
          checked={reducedMotion === 'on'}
          onCheckedChange={(on) => setReducedMotion(on ? 'on' : 'system')}
          className="max-w-prose"
        />
      </header>

      <Section title="Button">
        {(['md', 'compact', 'pill'] as const).map((size) => (
          <div key={size} className="flex flex-wrap items-center gap-3">
            <Button label="Start lesson" size={size} icon="play" iconWeight="fill" />
            <Button label="Pop" variant="tinted" size={size} />
            <Button label="Sandbox" variant="sandbox" size={size} />
            <Button label="Practice" variant="practice" size={size} />
            <Button label="Disabled" size={size} disabled />
          </div>
        ))}
        <div>
          <Button label="A link to the tokens page" variant="tinted" href="/dev/tokens" />
        </div>
      </Section>

      <Section title="IconButton">
        <div className="flex flex-wrap items-center gap-4">
          <IconButton icon="close" label="Close" shortcut="Esc" />
          <IconButton
            icon="bookmark"
            label="Bookmark"
            active={bookmarked}
            iconWeight={bookmarked ? 'fill' : 'regular'}
            onClick={() => setBookmarked(!bookmarked)}
          />
          <IconButton
            variant="round"
            text={`${speed}×`}
            label="Speed"
            shortcut="S"
            onClick={() => setSpeed(speed === 2 ? 0.5 : speed * 2)}
          />
          <IconButton variant="round" icon="code" label="Code" active shortcut="C" />
          <IconButton variant="step" icon="step-back" label="Previous step" shortcut="←" />
          <IconButton
            variant="play"
            icon={playing ? 'pause' : 'play'}
            label={playing ? 'Pause' : 'Play'}
            shortcut="Space"
            onClick={() => setPlaying(!playing)}
          />
          <IconButton variant="step" icon="step-forward" label="Next step" shortcut="→" />
          <IconButton icon="undo" label="Undo" disabled />
        </div>
      </Section>

      <Section title="Chip">
        <div className="flex flex-wrap items-center gap-3">
          <Chip tone="signal" icon="streak" value="4" text="days" label="4 day streak" />
          <Chip tone="primary" icon="done" value="12" text="topics" />
          <Chip text="Neutral" />
        </div>
      </Section>

      <Section title="ProgressBar, Scrubber and StatStrip">
        <div className="flex max-w-prose flex-col gap-6">
          <ProgressBar value={0.4} label="Stack, 40% done" />
          <div className="rounded-xl bg-primary-soft p-4">
            <ProgressBar value={0.7} track="tinted" label="Continue, 70% done" />
          </div>
          <SegmentedProgress total={8} done={3} label="Question 4 of 8" />
          <Scrubber current={4} total={12} />
          <StatStrip
            items={[
              { label: 'Topics', value: '6/27' },
              { label: 'Streak', value: '4' },
              { label: 'Accuracy', value: '82%' },
            ]}
          />
        </div>
      </Section>

      <Section title="Switch and TextField">
        <div className="flex max-w-prose flex-col gap-6">
          <Switch label="Sound" checked={sound} onCheckedChange={setSound} />
          <Switch label="Disabled" checked={false} onCheckedChange={() => {}} disabled />
          <TextField
            label="Value to push"
            inputMode="numeric"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            error={invalid ? 'Enter a whole number, like 42.' : undefined}
            accessory={
              <IconButton
                icon="random"
                label="Random value"
                onClick={() => setValue(String(Math.floor(Math.random() * 100)))}
              />
            }
          />
          <TextField label="Search" labelHidden placeholder="Search topics" />
        </div>
      </Section>

      <Section title="Dialog and SidePanel">
        <div className="flex flex-wrap gap-3">
          <Dialog
            title="Keyboard shortcuts"
            description="Every lesson action has a key."
            trigger={<Button label="Open dialog" variant="tinted" />}
          >
            <p className="text-body">A bottom sheet below md, a centred card from md up.</p>
            <Button label="Got it" />
          </Dialog>
          <Button label="Open side panel" variant="tinted" onClick={() => setPanelOpen(true)} />
          <SidePanel title="Chapters" open={panelOpen} onOpenChange={setPanelOpen}>
            <ol className="flex flex-col gap-3 text-body">
              <li>1. What a stack is</li>
              <li>2. Push</li>
              <li>3. Pop</li>
            </ol>
          </SidePanel>
        </div>
      </Section>

      <Section title="TopicCard and QuizCard">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <li>
            <TopicCard
              topicId="stack"
              title="Stack"
              summary="A short sentence about the topic."
              subtitle="6 chapters"
              glyph="stack"
              category="linear"
              status={{ kind: 'progress', done: 0, total: 6 }}
              href="#stack"
            />
          </li>
          <li>
            <TopicCard
              topicId="queue"
              title="Queue"
              summary="A short sentence about the topic."
              subtitle="5 chapters"
              glyph="queue"
              category="linear"
              status={{ kind: 'progress', done: 2, total: 5 }}
              href="#queue"
            />
          </li>
          <li>
            <TopicCard
              {...topic('avl-tree')}
              summary="A short sentence about the topic."
              subtitle="6 chapters"
              status={{ kind: 'done' }}
              href="#bst"
            />
          </li>
          <li>
            <QuizCard
              topicId="big-o"
              title="Big O"
              glyph="big-o"
              category="foundations"
              questions={8}
              href="#big-o"
            />
          </li>
          <li>
            <QuizCard
              {...topic('breadth-first-search')}
              questions={8}
              score={{ best: 6, total: 8 }}
              href="#bfs"
            />
          </li>
        </ul>
      </Section>

      <Section title="OptionTile and FeedbackPanel">
        <div className="grid max-w-prose grid-cols-2 gap-3">
          {STATES.map((state) => (
            <OptionTile key={state} text="O(1)" layout="value" state={state} />
          ))}
          <OptionTile text="True" layout="word" state="idle" />
          <OptionTile text="False" layout="word" state="wrong" disabled />
        </div>
        <div className="flex max-w-prose flex-col gap-3">
          {[
            'A stack returns the most recent item first.',
            'A stack returns the oldest item first.',
          ].map((text, index) => (
            <OptionTile
              key={text}
              text={text}
              layout="text"
              state={
                picked === null
                  ? 'idle'
                  : index === 0
                    ? 'correct'
                    : picked === text
                      ? 'wrong'
                      : 'faded'
              }
              disabled={picked !== null}
              onSelect={() => setPicked(text)}
            />
          ))}
        </div>
        <div className="flex max-w-prose flex-col gap-4">
          <FeedbackPanel
            result="correct"
            title="Correct"
            explanation="Pop takes the top item, the one pushed last."
            actionLabel="Next question"
            onAction={() => setPicked(null)}
          />
          <FeedbackPanel
            result="incorrect"
            title="Not quite"
            explanation="That's a queue. A stack returns the newest item first."
            actionLabel="Next question"
            secondaryLabel="See in lesson"
          />
        </div>
      </Section>
    </main>
  );
}
