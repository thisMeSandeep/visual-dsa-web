import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TooltipProvider } from '@/components/tooltip';
import { getTopicMeta } from '@/content/registry';
import type { Scene } from '@/engine/core/types';
import type { CanvasPress } from '@/viz/canvas/types';
import { boardToCanvas } from '@/viz/renderers/graph/layout';
import { SIZES } from '@/viz/sizes.fixture';

import { SandboxScreen } from './sandbox-screen';

// The canvas has its own tests; here it names the step and keeps what the editor needs.
const canvas: { scene?: Scene; onPress?: ((press: CanvasPress) => void) | undefined } = {};
vi.mock('@/viz/visualization', () => ({
  Visualization: (props: {
    label: string;
    scene: Scene;
    onPress?: (press: CanvasPress) => void;
  }) => {
    canvas.scene = props.scene;
    canvas.onPress = props.onPress;
    return <div role="img" aria-label={props.label} />;
  },
}));
vi.mock('@/theme/use-viz-sizes', () => ({ useVizSizes: () => SIZES }));

function open(topicId: string) {
  render(
    <TooltipProvider>
      <SandboxScreen topic={getTopicMeta(topicId)!} />
    </TooltipProvider>,
  );
}
const stat = (label: string) =>
  within(screen.getByRole('list', { name: 'Stats' })).getByText(label).nextSibling?.textContent;
const button = (name: string) => screen.getByRole('button', { name });
/** Runs the trace to its last step, as autoplay would. */
const toEnd = () => fireEvent.keyDown(window, { key: 'End' });

describe('SandboxScreen', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
  });

  it('pushes with Enter, pops with a button, and undoes and resets', () => {
    open('stack');
    const size = Number(stat('Size'));
    const field = screen.getByRole('textbox', { name: /Value/ });
    expect(button('Undo')).toHaveProperty('disabled', true);

    fireEvent.change(field, { target: { value: '42' } });
    fireEvent.submit(field.closest('form')!);
    toEnd();
    expect(stat('Size')).toBe(String(size + 1));
    expect(stat('Top')).toBe('42');
    expect(field).toHaveProperty('value', '');

    fireEvent.click(button('Pop'));
    toEnd();
    expect(stat('Size')).toBe(String(size));

    fireEvent.keyDown(window, { key: 'u' });
    expect(stat('Size')).toBe(String(size + 1));
    fireEvent.click(button('Reset'));
    expect(stat('Size')).toBe(String(size));
  });

  it('shows a bad value under its field and runs nothing', () => {
    open('stack');
    const field = screen.getByRole('textbox', { name: /Value/ });
    fireEvent.change(field, { target: { value: 'abc' } });
    fireEvent.click(button('Push'));
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(button('Undo')).toHaveProperty('disabled', true);
    fireEvent.change(field, { target: { value: '7' } });
    expect(field.getAttribute('aria-invalid')).toBeNull();
  });

  it('shows an engine error as a canvas step: popping an empty stack', () => {
    open('stack');
    fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
    fireEvent.click(button('Pop'));
    toEnd();
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/empty/i);
    expect(within(screen.getByRole('main')).getByText(/underflow/i)).toBeDefined();
  });

  it('switches tools and fills the expression from the preset', () => {
    open('stack');
    fireEvent.click(screen.getByRole('radio', { name: 'Bracket checker' }));
    const field = screen.getByRole('textbox', { name: 'Expression' });
    expect((field as HTMLInputElement).value).not.toBe('');
    fireEvent.click(button('Check'));
    act(() => toEnd());
    expect(within(screen.getByRole('main')).getAllByText(/balanced/i).length).toBeGreaterThan(0);
  });

  it('runs a keyed operation with every field it needs', () => {
    open('array');
    fireEvent.click(button('Insert'));
    expect(screen.getByRole('textbox', { name: 'Index' }).getAttribute('aria-invalid')).toBe(
      'true',
    );
    expect(screen.getByRole('textbox', { name: /Value/ }).getAttribute('aria-invalid')).toBe(
      'true',
    );
  });

  describe('graph editor', () => {
    const tap = (press: Omit<CanvasPress, 'kind'>, kind: CanvasPress['kind'] = 'tap') =>
      act(() => canvas.onPress!({ kind, ...press }));
    const at = (x: number, y: number) => boardToCanvas({ x, y }, SIZES);
    /** The graph's node ids, in the order they were added. */
    const nodeIds = () =>
      (canvas.scene?.elements ?? [])
        .filter((element) => element.kind === 'cell' && element.slot.type === 'point')
        .map((element) => element.id);
    const edgeIds = () =>
      (canvas.scene?.elements ?? []).filter((e) => e.kind === 'edge').map((e) => e.id);

    it('adds nodes, joins them, and deletes, undoes and resets through the session', () => {
      open('graph-basics');
      fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
      expect(stat('Vertices')).toBe('0');
      tap(at(0.2, 0.3));
      tap(at(0.8, 0.7));
      expect(stat('Vertices')).toBe('2');

      const [a, b] = nodeIds();
      tap({ ...at(0.2, 0.3), target: a! });
      // Selecting a node makes it the search's start.
      expect(screen.getByRole('textbox', { name: 'From' })).toHaveProperty('value', 'A');
      tap({ ...at(0.8, 0.7), target: b! });
      expect(stat('Edges')).toBe('1');

      // A right-click (or long-press) on the edge selects it; Delete removes it.
      tap({ x: 0, y: 0, target: edgeIds()[0]! }, 'long');
      expect(screen.getByRole('region', { name: /Selected: Edge A–B/ })).toBeDefined();
      fireEvent.keyDown(window, { key: 'Delete' });
      expect(stat('Edges')).toBe('0');
      fireEvent.keyDown(window, { key: 'u' });
      expect(stat('Edges')).toBe('1');
      fireEvent.click(button('Reset'));
      expect(stat('Vertices')).toBe('0');
    });

    it('shows a refused edit on the canvas: a node too close to another', () => {
      open('graph-basics');
      fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
      tap(at(0.5, 0.5));
      tap(at(0.52, 0.5));
      toEnd();
      expect(stat('Vertices')).toBe('1');
      expect(within(screen.getByRole('main')).getByText(/too close to/)).toBeDefined();
    });

    it('clears the selection with Esc', () => {
      open('graph-basics');
      tap({ x: 0, y: 0, target: nodeIds()[0]! });
      expect(screen.getByRole('region', { name: /Selected: Node/ })).toBeDefined();
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('region', { name: /Selected/ })).toBeNull();
    });
  });
});
