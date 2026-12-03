'use client';

import { useState } from 'react';

import { IconButton } from '@/components/icon-button';
import { SegmentedControl } from '@/components/segmented-control';
import { Switch } from '@/components/switch';
import { config } from '@/config';
import { captionText } from '@/content/captions';
import type { Step } from '@/engine/core/types';
import { createStack, traceStack, type StackOperation } from '@/engine/structures/stack';
import { useSettings } from '@/stores/settings';
import { Visualization } from '@/viz/visualization';

/** Push, peek and pop on a stack of four, then an overflow, a pop and a clear. */
const OPERATIONS: StackOperation[] = [
  { type: 'push', value: '42' },
  { type: 'push', value: '17' },
  { type: 'push', value: '8' },
  { type: 'peek' },
  { type: 'pop' },
  { type: 'push', value: '5' },
  { type: 'push', value: '9' },
  { type: 'push', value: '3' },
  { type: 'pop' },
  { type: 'clear' },
];

function buildSteps(): Step[] {
  let model = createStack([], 4);
  const steps: Step[] = [];
  for (const operation of OPERATIONS) {
    const result = traceStack(model, operation);
    steps.push(...result.trace.steps);
    model = result.model;
  }
  return steps;
}

const STEPS = buildSteps();

export function CanvasScreen() {
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState<number>(config.player.defaultSpeed);
  const [zoomed, setZoomed] = useState(false);
  const theme = useSettings((state) => state.theme);
  const setTheme = useSettings((state) => state.setTheme);
  const reducedMotion = useSettings((state) => state.reducedMotion);
  const setReducedMotion = useSettings((state) => state.setReducedMotion);
  const step = STEPS[index]!;

  return (
    <main className="mx-auto flex max-w-content flex-col gap-6 px-6 py-10 text-ink">
      <h1 className="text-title font-bold">Canvas</h1>
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl
          label="Theme"
          value={theme}
          onChange={setTheme}
          options={config.settings.themes.map((value) => ({ value, label: value }))}
        />
        <SegmentedControl
          label="Speed"
          value={speed}
          onChange={setSpeed}
          options={config.player.speeds.map((value) => ({ value, label: `${value}×` }))}
        />
        <Switch
          label="Reduce motion"
          checked={reducedMotion === 'on'}
          onCheckedChange={(on) => setReducedMotion(on ? 'on' : 'off')}
        />
      </div>
      <div className="h-96 rounded-xl border-hairline border-line bg-surface">
        <Visualization
          scene={step.scene}
          speed={speed}
          label={step.a11y}
          onZoomChange={setZoomed}
          onRestart={() => setIndex(0)}
        />
      </div>
      <p className="min-h-14 text-body">{captionText(step.caption)}</p>
      <p className="text-label text-muted">
        {zoomed ? 'Zoomed: a swipe here would pan, not step.' : 'At the fit.'} Wheel, pinch,
        double-click, drag while zoomed, and + − 0 with the canvas focused.
      </p>
      <div className="flex items-center gap-4">
        <IconButton
          variant="step"
          icon="step-back"
          label="Previous step"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        />
        <span className="font-mono text-value tabular-nums">
          {index + 1} / {STEPS.length}
        </span>
        <IconButton
          variant="step"
          icon="step-forward"
          label="Next step"
          disabled={index === STEPS.length - 1}
          onClick={() => setIndex(index + 1)}
        />
      </div>
    </main>
  );
}
