'use client';

/**
 * The graph editor's controls (F-604, F-605): what the selection lets you do, and the graph's
 * settings. Presses are read by graph-editor-state.ts; every change runs as the structure's
 * traced operation through the sandbox session, so Undo and Reset cover it and a refused edit
 * shows why on the canvas.
 */
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/button';
import { SegmentedControl } from '@/components/segmented-control';
import { TextField } from '@/components/text-field';
import { config } from '@/config';
import type { Caption, Scene } from '@/engine/core/types';
import { nodeById, type GraphModel, type GraphOperation } from '@/engine/structures/graph';
import type { VizSizes } from '@/theme';
import type { CanvasPress } from '@/viz/canvas/types';
import { canvasToBoard, isOnBoard } from '@/viz/renderers/graph/layout';

import { edgeEnds, IDLE, type EditorState } from './graph-editor-state';

const { weightRange } = config.graph;

/** The editor outlines the board, so the learner can see where nodes can go. */
export const withBoard = (scene: Scene): Scene => ({
  ...scene,
  meta: { ...scene.meta, board: 'yes' },
});

/**
 * The scene on screen with the selected node or edge marked. Marked in place, not redrawn from
 * the model, so nothing moves under the pointer between the first click and the second.
 */
export const withSelection = (scene: Scene, id: string): Scene => ({
  ...scene,
  elements: scene.elements.map((element) =>
    element.id === id && (element.kind === 'cell' || element.kind === 'edge')
      ? { ...element, state: 'active' }
      : element,
  ),
});

/** Where a press landed on the board, or undefined if it landed off it. */
export const boardPoint = (press: CanvasPress, sizes: VizSizes) =>
  isOnBoard(press, sizes) ? canvasToBoard(press, sizes) : undefined;

/** What to do next with the selection, as a caption, or undefined with nothing selected. */
export function selectionPrompt(model: GraphModel, state: EditorState): Caption | undefined {
  const selection = state.selection;
  const node = selection?.kind === 'node' ? nodeById(model, selection.id) : undefined;
  if (node) {
    return state.moving
      ? { text: `Click where **${node.label}** should go.` }
      : { text: `**${node.label}** is selected. Click another node to join them.` };
  }
  const ends = selection?.kind === 'edge' ? edgeEnds(model, selection.id) : undefined;
  return ends
    ? { text: `The edge **${ends.from}${model.directed ? '→' : '–'}${ends.to}** is selected.` }
    : undefined;
}

type EditProps = {
  model: GraphModel;
  state: EditorState;
  setState: (state: EditorState) => void;
  edit: (operation: GraphOperation) => void;
};

/** The removal Delete runs for the selection, if anything is selected. */
export function removalFor(model: GraphModel, state: EditorState): GraphOperation | undefined {
  const selection = state.selection;
  const node = selection?.kind === 'node' ? nodeById(model, selection.id) : undefined;
  if (node) return { type: 'removeNode', node: node.label };
  const ends = selection?.kind === 'edge' ? edgeEnds(model, selection.id) : undefined;
  return ends ? { type: 'removeEdge', ...ends } : undefined;
}

/** Actions for the selected node (Move, Delete) or edge (its weight, Delete); none otherwise. */
export function GraphSelectionActions({ model, state, setState, edit }: EditProps) {
  const selection = state.selection;
  const node = selection?.kind === 'node' ? nodeById(model, selection.id) : undefined;
  const ends = selection?.kind === 'edge' ? edgeEnds(model, selection.id) : undefined;
  const [weight, setWeight] = useState('');
  const [problem, setProblem] = useState<string>();
  const removal = removalFor(model, state);
  const done = () => setState(IDLE);
  if (!node && !ends) return null;

  const applyWeight = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(weight.trim());
    if (!ends || weight.trim() === '' || !Number.isInteger(value)) {
      setProblem(`Type a whole number, ${weightRange.min}–${weightRange.max}.`);
      return;
    }
    setProblem(undefined);
    setWeight('');
    edit({ type: 'setWeight', ...ends, weight: value });
    done();
  };

  const title = node
    ? `Node ${node.label}`
    : `Edge ${ends!.from}${model.directed ? '→' : '–'}${ends!.to}`;
  return (
    <section
      aria-label={`Selected: ${title}`}
      className="flex flex-col gap-3 rounded-lg bg-surface p-3"
    >
      <p className="text-label font-medium text-ink-2">Selected: {title}</p>
      {ends && model.weighted ? (
        // Its own form, so Enter sets the weight rather than running the tool's operation.
        <form onSubmit={applyWeight} noValidate className="flex items-start gap-2">
          <TextField
            label={`Weight (${weightRange.min}–${weightRange.max})`}
            labelHidden
            placeholder={`Weight ${weightRange.min}–${weightRange.max}`}
            value={weight}
            onChange={(event) => {
              setWeight(event.target.value);
              setProblem(undefined);
            }}
            error={problem}
            inputMode="text"
            autoComplete="off"
            className="flex-1"
          />
          <Button label="Set" size="compact" type="submit" />
        </form>
      ) : null}
      <div className="grid grid-cols-3 gap-2">
        {node ? (
          <Button
            label={state.moving ? 'Cancel move' : 'Move'}
            variant="neutral"
            size="compact"
            onClick={() => setState({ ...state, moving: !state.moving })}
          />
        ) : null}
        <Button
          label="Delete"
          variant="neutral"
          size="compact"
          onClick={() => {
            if (removal) edit(removal);
            done();
          }}
        />
        <Button label="Done" variant="neutral" size="compact" onClick={done} />
      </div>
    </section>
  );
}

/** The graph's settings: one-way or two-way edges, with or without weights. */
export function GraphSettings({ model, edit }: Pick<EditProps, 'model' | 'edit'>) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <SegmentedControl
        label="Edges"
        options={[
          { value: 'undirected', label: 'Two-way' },
          { value: 'directed', label: 'One-way' },
        ]}
        value={model.directed ? 'directed' : 'undirected'}
        onChange={(value) => edit({ type: 'setDirected', directed: value === 'directed' })}
      />
      <SegmentedControl
        label="Weights"
        options={[
          { value: 'off', label: 'Plain' },
          { value: 'on', label: 'Weights' },
        ]}
        value={model.weighted ? 'on' : 'off'}
        onChange={(value) => edit({ type: 'setWeighted', weighted: value === 'on' })}
      />
    </div>
  );
}
