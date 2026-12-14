'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';

import { BackLink } from '@/components/back-link';
import { Button } from '@/components/button';
import { IconButton, IconLink } from '@/components/icon-button';
import { HomeLink } from '@/components/site-nav';
import { RichText } from '@/components/rich-text';
import { Scrubber } from '@/components/scrubber';
import { SegmentedControl } from '@/components/segmented-control';
import { TextField } from '@/components/text-field';
import { config } from '@/config';
import type { ShortcutId } from '@/config/shortcuts';
import { captionSegments, captionText } from '@/content/captions';
import { isTopicId, TOPIC_SANDBOXES } from '@/content/registry';
import type { SandboxConfig, TopicMeta } from '@/content/schema';
import { createRng } from '@/engine/core/rng';
import { restingStep, STRUCTURES } from '@/engine/lesson/structures';
import type { GridBrush, GridModel } from '@/engine/algorithms/patterns';
import type { GraphModel, GraphOperation } from '@/engine/structures/graph';
import {
  applyOperation,
  canUndo,
  loadPreset,
  reset,
  startSession,
  undo,
  type RestStep,
  type SandboxSession,
} from '@/engine/sandbox/session';
import { useHotkeys } from '@/hooks/use-hotkeys';
import { useMounted } from '@/hooks/use-mounted';
import { useSettings } from '@/stores/settings';
import { useVizSizes } from '@/theme/use-viz-sizes';
import {
  playerActions,
  useCanGoBack,
  useCanGoForward,
  useCurrentStep,
  usePlayer,
  usePlayerStatus,
  useStepIndex,
  useStepNumber,
  useTotalSteps,
} from '@/stores/use-player';
import type { CanvasPress } from '@/viz/canvas/types';
import { OperationCounters } from '@/viz/operation-counters';
import { Visualization } from '@/viz/visualization';

import { ShortcutsDialog } from '../lesson/shortcuts-dialog';
import { FIELDS, readFields, toolFields, type FieldId } from './fields';
import {
  boardPoint,
  GraphSelectionActions,
  GraphSettings,
  removalFor,
  selectionPrompt,
  withBoard,
  withSelection,
} from './graph-editor';
import { IDLE, onPress, type EditorState } from './graph-editor-state';
import { GridBrushes, useGridEditor } from './grid-editor';
import { intervalsText, type Pair } from './intervals-input';
import { SliderRow } from './slider-row';

const keys = config.shortcuts;
const SANDBOX_SHORTCUTS: readonly ShortcutId[] = [
  'playPause',
  'prev',
  'next',
  'first',
  'last',
  'undo',
  'help',
];
/** The graph editor adds Delete and Esc for the selection. */
const EDITOR_SHORTCUTS: readonly ShortcutId[] = [...SANDBOX_SHORTCUTS, 'remove', 'deselect'];
const GRID_SHORTCUTS: readonly ShortcutId[] = [...SANDBOX_SHORTCUTS, 'gridMove', 'gridPaint'];
/** No brushes: the tool's canvas isn't a grid. One array, so it's the same on every render. */
const NO_BRUSHES: readonly GridBrush[] = [];
const UNDONE = 'Undone: back to before the last change.';

type Operation = SandboxConfig['operations'][number];

/** The fields an operation reads: its input's, or for a slider, the ones it also reads. */
const fieldsInput = (operation: Operation) =>
  operation.input === 'slider' ? operation.fields : operation.input;
type Preset = SandboxConfig['presets'][number];
type Texts = Partial<Record<FieldId, string>>;

const plainCaption = (text: string) =>
  captionSegments(text)
    .map((segment) => segment.text)
    .join('');

/**
 * What a preset puts in the fields its primary action reads: an expression, a sort's numbers (and
 * a target or a range of indices), one word or two words, letters, two
 * union-find items, a tree's target sum or two nodes, or intervals (and one to insert).
 */
function presetTexts(primary: Operation | undefined, preset: Preset): Texts {
  const input = preset.input as
    | {
        expression?: unknown;
        values?: unknown;
        a?: unknown;
        b?: unknown;
        word?: unknown;
        target?: unknown;
        left?: unknown;
        right?: unknown;
        loop?: unknown;
        rotation?: unknown;
        weights?: unknown;
        days?: unknown;
        p?: unknown;
        q?: unknown;
        intervals?: unknown;
        added?: unknown;
      }
    | undefined;
  if (primary?.input === 'words' && typeof input?.a === 'string' && typeof input.b === 'string') {
    return { words: `${input.a} ${input.b}` };
  }
  if (
    primary?.input === 'item-item' &&
    typeof input?.a === 'string' &&
    typeof input.b === 'string'
  ) {
    return { itemA: input.a, itemB: input.b };
  }
  if (primary?.input === 'expression' && typeof input?.expression === 'string') {
    return { expression: input.expression };
  }
  if (primary?.input === 'values' && Array.isArray(input?.values)) {
    return { values: input.values.join(' ') };
  }
  if (primary?.input === 'repeated-values' && Array.isArray(input?.values)) {
    return { repeatedValues: input.values.join(' ') };
  }
  if (primary?.input === 'values-value' && Array.isArray(input?.values)) {
    const target = typeof input.target === 'number' ? { value: String(input.target) } : {};
    return { values: input.values.join(' '), ...target };
  }
  if (primary?.input === 'word' && typeof input?.word === 'string') {
    return { word: input.word };
  }
  // No letters in the preset clears the field: none is a fine thing to choose from.
  if (primary?.input === 'letters') {
    return { letters: typeof input?.word === 'string' ? input.word : '' };
  }
  /** A preset's number as a field's text, if it gave one. */
  const number = (field: FieldId, value: unknown): Texts =>
    typeof value === 'number' ? { [field]: String(value) } : {};
  if (primary?.input === 'numbers-target' && Array.isArray(input?.values)) {
    return { choiceNumbers: input.values.join(' '), ...number('targetSum', input.target) };
  }
  if (primary?.input === 'weights-days' && Array.isArray(input?.weights)) {
    return { weights: input.weights.join(' '), ...number('days', input.days) };
  }
  if (primary?.input === 'target-sum') return number('targetSum', input?.target);
  if (
    primary?.input === 'two-values' &&
    typeof input?.p === 'string' &&
    typeof input.q === 'string'
  ) {
    return { p: input.p, q: input.q };
  }
  // No intervals in the preset clears the field: an empty list. validate:content checked each pair.
  if (primary?.input === 'intervals' || primary?.input === 'intervals-interval') {
    return {
      intervals: intervalsText((input?.intervals ?? []) as Pair[]),
      ...(input?.added === undefined ? {} : { newInterval: intervalsText([input.added as Pair]) }),
    };
  }
  if (Array.isArray(input?.values)) {
    const signedValues = input.values.join(' ');
    if (primary?.input === 'signed-values') return { signedValues };
    if (primary?.input === 'values-rotation-value') {
      return {
        values: signedValues,
        rotation: String(typeof input.rotation === 'number' ? input.rotation : 0),
        ...number('value', input.target),
      };
    }
    if (primary?.input === 'values-range') {
      return {
        values: signedValues,
        ...number('left', input.left),
        ...number('right', input.right),
      };
    }
    if (primary?.input === 'signed-values-range') {
      return { signedValues, ...number('left', input.left), ...number('right', input.right) };
    }
    if (primary?.input === 'signed-values-value') {
      return { signedValues, ...number('value', input.target) };
    }
    // No loop in the preset clears the field: empty means no cycle.
    if (primary?.input === 'values-loop') {
      return { values: signedValues, loop: '', ...number('loop', input.loop) };
    }
  }
  return {};
}

/**
 * Play mode (F-601–F-603, F-605, F-606): run any operation on a live structure. A topic can have
 * several tools (the Stack has the stack and the bracket checker); a switch at the top of the
 * dock picks one, starting it fresh. Client-only: the random values and the saved speed belong
 * to this browser.
 */
export function SandboxScreen({ topic }: { topic: TopicMeta }) {
  const tools = isTopicId(topic.id) ? TOPIC_SANDBOXES[topic.id] : undefined;
  const [toolId, setToolId] = useState(tools?.[0]?.id);
  const tool = tools?.find((item) => item.id === toolId) ?? tools?.[0];
  const mounted = useMounted();
  if (!tools || !tool || !mounted) {
    return (
      <div className="flex h-dvh flex-col bg-background text-ink">
        <SandboxTopBar topic={topic} />
        {mounted ? (
          <p className="p-6 text-body text-ink-2">This topic has no sandbox yet.</p>
        ) : null}
      </div>
    );
  }
  return (
    <Playground key={tool.id} topic={topic} sandbox={tool} tools={tools} onToolChange={setToolId} />
  );
}

function SandboxTopBar({
  topic,
  actions,
}: {
  topic: TopicMeta;
  actions?: { canUndo: boolean; onUndo: () => void; onReset: () => void; onShortcuts: () => void };
}) {
  const base = `/topic/${topic.id}`;
  return (
    <header className="flex h-top-bar shrink-0 items-center gap-1 border-b-hairline border-line px-2">
      <BackLink fallback={base} />
      {/* The mark too where there's room; on a phone Back is enough. */}
      <div className="max-sm:hidden">
        <HomeLink />
      </div>
      <div className="min-w-0 flex-1 px-1">
        <h1 className="truncate text-body font-bold">{topic.title}</h1>
        <p className="truncate text-label text-mode-sandbox-ink">Sandbox</p>
      </div>
      {actions ? (
        <>
          <IconButton
            icon="undo"
            label="Undo"
            shortcut={keys.undo.label}
            disabled={!actions.canUndo}
            onClick={actions.onUndo}
          />
          <IconButton icon="reset" label="Reset" onClick={actions.onReset} />
          <IconLink href={`${base}/learn`} icon="learn" label="Lesson" />
          {/* A phone has no keyboard for shortcuts. */}
          <div className="hidden items-center gap-1 md:flex">
            <IconButton
              icon="shortcuts"
              label="Keyboard shortcuts"
              shortcut={keys.help.label}
              onClick={actions.onShortcuts}
            />
          </div>
        </>
      ) : null}
    </header>
  );
}

function Playground({
  topic,
  sandbox,
  tools,
  onToolChange,
}: {
  topic: TopicMeta;
  sandbox: SandboxConfig;
  tools: readonly SandboxConfig[];
  onToolChange: (toolId: string) => void;
}) {
  // validate:content checks the structure, its operations and every preset.
  const definition = STRUCTURES[sandbox.structure]!;
  const firstPreset = sandbox.presets[0]!;
  const build = (preset: Preset) => definition.create(preset.input, `presets.${preset.id}`);
  const restWith =
    (caption: string): RestStep<unknown> =>
    (model) =>
      restingStep(definition, model, { text: caption });

  // A slider operation (Big O's n) gets its own row; the rest are buttons, the first primary.
  const slider = sandbox.operations.find((operation) => operation.input === 'slider');
  const buttons = sandbox.operations.filter((operation) => operation !== slider);
  const primary = buttons[0];
  const fields = toolFields(sandbox.operations.map(fieldsInput));

  const [preset, setPreset] = useState<Preset>(firstPreset);
  const [session, setSession] = useState<SandboxSession<unknown>>(() =>
    startSession(build(firstPreset), restWith(firstPreset.hint)),
  );
  const [texts, setTexts] = useState<Texts>(() => ({
    from: config.graph.labels[0],
    ...presetTexts(primary, firstPreset),
  }));
  const [problems, setProblems] = useState<Texts>({});
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [rng] = useState(() => createRng(Date.now()));
  // A graph tool's canvas is an editor (F-604): what's selected, and whether a move is pending.
  const graphEditor = sandbox.editor && 'settings' in sandbox.editor ? sandbox.editor : undefined;
  const brushes =
    sandbox.editor && 'brushes' in sandbox.editor ? sandbox.editor.brushes : NO_BRUSHES;
  const [editor, setEditor] = useState<EditorState>(IDLE);
  const sizes = useVizSizes();

  const speed = useSettings((state) => state.defaultSpeed);
  const player = usePlayer(session.steps, 0, speed);
  const actions = playerActions(player);
  const step = useCurrentStep(player);
  const status = usePlayerStatus(player);
  const index = useStepIndex(player);
  const number = useStepNumber(player);
  const total = useTotalSteps(player);
  const canBack = useCanGoBack(player);
  const canForward = useCanGoForward(player);
  // Each operation's trace plays from its first step.
  useEffect(() => {
    if (session.steps.length > 1) playerActions(player).play();
  }, [player, session.steps]);

  const setText = (id: FieldId, text: string) => {
    setTexts((current) => ({ ...current, [id]: text }));
    setProblems((current) => ({ ...current, [id]: undefined }));
  };

  /** Runs an operation with what the fields hold, or with `given` input (the slider's). */
  const run = (operation: Operation, given?: Record<string, unknown>) => {
    const read = readFields(fieldsInput(operation), texts);
    if (!read.ok) {
      setProblems((current) => ({ ...current, ...read.problems }));
      return;
    }
    const used = new Set(Object.keys(read.input));
    setTexts((current) => {
      const next = { ...current };
      for (const id of fields) if (FIELDS[id].clearsAfterRun && used.has(id)) next[id] = '';
      return next;
    });
    setProblems({});
    setEditor(IDLE);
    const input = operation.input ? { ...read.input, ...given } : undefined;
    const result = definition.operations[operation.id]!(session.model, input, 'sandbox');
    setSession(applyOperation(session, result));
  };

  const choosePreset = (id: string) => {
    const next = sandbox.presets.find((option) => option.id === id);
    if (!next) return;
    setPreset(next);
    setEditor(IDLE);
    gridEditor.reset();
    setSession(loadPreset(session, build(next), restWith(next.hint)));
    setTexts((current) => ({ ...current, ...presetTexts(primary, next) }));
    setProblems({});
  };
  const undoLast = () => {
    setEditor(IDLE);
    setSession(undo(session, restWith(UNDONE)));
  };
  const resetAll = () => {
    setEditor(IDLE);
    setSession(reset(session, restWith(preset.hint)));
  };

  /** Runs a graph edit as the structure's operation, so Undo and Reset cover it too. */
  const edit = (operation: GraphOperation) => {
    const { type, ...input } = operation;
    const result = definition.operations[type]!(session.model, input, 'sandbox');
    setSession(applyOperation(session, result));
  };
  // The editor shows what's selected over the last step, and outlines the board.
  const graph = graphEditor ? (session.model as GraphModel) : undefined;
  /** A grid's canvas is an editor too: a press changes a cell, with whichever brush is picked. */
  const gridEditor = useGridEditor({
    model: brushes.length > 0 ? (session.model as GridModel) : undefined,
    brushes,
    sizes,
    paint: (input) => {
      const result = definition.operations.paint!(session.model, input, 'sandbox');
      setSession(applyOperation(session, result));
    },
  });
  /** A press on the graph editor's canvas. Selecting a node also makes it the search's start. */
  const press = (event: CanvasPress) => {
    if (!graph || !sizes) return;
    const result = onPress(graph, editor, event, boardPoint(event, sizes));
    setEditor(result.state);
    const selected = result.state.selection;
    const node = selected?.kind === 'node' ? graph.nodes.find((n) => n.id === selected.id) : null;
    if (node) setText('from', node.label);
    if (result.edit) edit(result.edit);
  };

  useHotkeys({
    prev: actions.prev,
    next: actions.next,
    playPause: () => (player.getState().status === 'playing' ? actions.pause() : actions.play()),
    first: () => actions.seek(0),
    last: () => actions.seek(player.getState().steps.length - 1),
    undo: undoLast,
    help: () => setShortcutsOpen(true),
    ...(graph
      ? {
          remove: () => {
            const removal = removalFor(graph, editor);
            if (!removal) return;
            setEditor(IDLE);
            edit(removal);
          },
          deselect: () => setEditor(IDLE),
        }
      : {}),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (primary) run(primary);
  };

  const playing = status === 'playing';
  const ended = status === 'ended';
  const stats = sandbox.stats.map((stat) => ({
    label: stat.label,
    value: String(step?.scene.meta?.[stat.key] ?? '–'),
  }));
  const selection = editor.selection;
  const scene =
    step && graph
      ? withBoard(selection ? withSelection(step.scene, selection.id) : step.scene)
      : step && gridEditor.withCursor(step.scene);
  const sceneLabel = selection && scene ? definition.describe(scene) : (step?.a11y ?? '');
  const shownCaption = (graph && selectionPrompt(graph, editor)) || step?.caption;
  const caption = shownCaption ? captionText(shownCaption) : '';

  return (
    <div className="flex h-dvh flex-col bg-background text-ink">
      <SandboxTopBar
        topic={topic}
        actions={{
          canUndo: canUndo(session),
          onUndo: undoLast,
          onReset: resetAll,
          onShortcuts: () => setShortcutsOpen(true),
        }}
      />
      {/* The dock sits beside the canvas from md up; under it on a phone, where the page
          scrolls and the canvas keeps a least height. */}
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pt-3 pb-safe-bottom md:flex-row md:overflow-hidden md:px-6">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
            <ul aria-label="Stats" className="flex flex-wrap gap-2">
              {stats.map((stat) => (
                <li
                  key={stat.label}
                  className="flex h-7 items-center gap-1.5 rounded-full border-hairline border-line bg-surface-raised px-3"
                >
                  <span className="text-label text-muted">{stat.label}</span>
                  <span className="font-mono text-index text-ink tabular-nums">{stat.value}</span>
                </li>
              ))}
            </ul>
            {step ? (
              <OperationCounters
                counters={step.counters}
                previous={session.steps[index - 1]?.counters}
                className="shrink-0"
              />
            ) : null}
          </div>
          <div
            className="relative min-h-canvas-stacked min-w-0 flex-1 overflow-hidden rounded-xl bg-surface md:min-h-0"
            {...gridEditor.frameProps}
          >
            {scene ? (
              <Visualization
                scene={scene}
                speed={speed}
                label={sceneLabel}
                onRestart={resetAll}
                {...(graph
                  ? { onPress: press }
                  : brushes.length > 0
                    ? { onPress: gridEditor.press }
                    : {})}
              />
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4">
              {total > 1 ? (
                <Scrubber current={number} total={total} onSeek={actions.seek} className="flex-1" />
              ) : (
                <span className="h-touch flex-1" />
              )}
              <span className="font-mono text-index text-muted tabular-nums" aria-hidden>
                {number} / {total}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 md:flex-nowrap">
              <p className="order-first flex min-h-14 basis-full items-center text-body text-ink-2 md:order-none md:basis-0 md:flex-1">
                <span>
                  <RichText text={caption} />
                </span>
              </p>
              <div className="mx-auto flex items-center gap-4 md:order-first md:mx-0">
                <IconButton
                  label="Previous step"
                  shortcut={keys.prev.label}
                  icon="step-back"
                  variant="step"
                  disabled={!canBack}
                  onClick={actions.prev}
                />
                <IconButton
                  label={playing ? 'Pause' : ended ? 'Replay' : 'Play'}
                  icon={playing ? 'pause' : ended ? 'reset' : 'play'}
                  variant="play"
                  shortcut={keys.playPause.label}
                  disabled={total < 2}
                  onClick={playing ? actions.pause : actions.play}
                />
                <IconButton
                  label="Next step"
                  shortcut={keys.next.label}
                  icon="step-forward"
                  variant="step"
                  disabled={!canForward}
                  onClick={actions.next}
                />
              </div>
            </div>
          </div>
        </div>

        <aside
          aria-label="Sandbox"
          className="flex shrink-0 flex-col gap-4 rounded-xl border-hairline border-line-strong bg-surface-raised p-4 md:max-h-full md:w-dock md:self-start md:overflow-y-auto"
        >
          {/* Outside the form: the weight field is a form of its own. */}
          {graph ? (
            <GraphSelectionActions
              key={selection?.id}
              model={graph}
              state={editor}
              setState={setEditor}
              edit={edit}
            />
          ) : null}
          <form
            aria-label="Sandbox controls"
            onSubmit={submit}
            noValidate
            className="flex flex-col gap-4"
          >
            {tools.length > 1 ? (
              <Group label="Tool">
                <SegmentedControl
                  label="Tool"
                  options={tools.map((item) => ({ value: item.id, label: item.label }))}
                  value={sandbox.id}
                  onChange={onToolChange}
                />
              </Group>
            ) : null}
            <Group label="Starting state">
              <SegmentedControl
                label="Starting state"
                wrap
                options={sandbox.presets.map((option) => ({
                  value: option.id,
                  label: option.label,
                }))}
                value={preset.id}
                onChange={choosePreset}
              />
            </Group>
            {brushes.length > 1 ? (
              <Group label="Draw">
                <GridBrushes
                  brushes={brushes}
                  value={gridEditor.brush}
                  onChange={gridEditor.setBrush}
                />
              </Group>
            ) : null}
            {graph && graphEditor?.settings ? (
              <Group label="Graph">
                <GraphSettings model={graph} edit={edit} />
              </Group>
            ) : null}
            {slider?.range ? (
              <SliderRow
                label={slider.label}
                value={Number(step?.scene.meta?.[slider.range.param] ?? slider.range.min)}
                range={slider.range}
                onSettle={(value) => run(slider, { [slider.range!.param]: value })}
              />
            ) : null}
            {fields.length > 0 ? (
              <div className="grid grid-cols-2 items-start gap-3">
                {fields.map((id) => {
                  const spec = FIELDS[id];
                  const random = spec.random;
                  return (
                    <TextField
                      key={id}
                      label={spec.label}
                      placeholder={spec.placeholder}
                      value={texts[id] ?? ''}
                      onChange={(event) => setText(id, event.target.value)}
                      error={problems[id]}
                      inputMode={spec.inputMode}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      accessory={
                        random ? (
                          <IconButton
                            icon="random"
                            label={random.label}
                            tooltip={false}
                            onClick={() => setText(id, random.fill(rng))}
                          />
                        ) : undefined
                      }
                      className={spec.wide || fields.length === 1 ? 'col-span-2' : ''}
                    />
                  );
                })}
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2">
              {buttons.map((operation) => (
                <Button
                  key={operation.id}
                  label={operation.label}
                  variant={operation === primary ? 'primary' : 'tinted'}
                  size="compact"
                  type={operation === primary ? 'submit' : 'button'}
                  {...(operation === primary ? {} : { onClick: () => run(operation) })}
                />
              ))}
            </div>
          </form>
        </aside>
      </main>
      {/* Read after each step: what the caption says, then what the drawing shows. */}
      <p aria-live="polite" aria-atomic className="sr-only">
        {step ? gridEditor.announcement(plainCaption(caption), sceneLabel) : ''}
      </p>
      <ShortcutsDialog
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
        available={
          graph ? EDITOR_SHORTCUTS : brushes.length > 0 ? GRID_SHORTCUTS : SANDBOX_SHORTCUTS
        }
      />
    </div>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label font-medium text-ink-2" aria-hidden>
        {label}
      </p>
      {children}
    </div>
  );
}
