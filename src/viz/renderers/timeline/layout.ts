/**
 * Timeline scene → drawables (docs/patterns.md PT-13). Pure, so it's unit-tested.
 *
 *                    end 4               ← the line across the lanes, if any, and its label
 *   by start  [ 1–4  ]│
 *                 [ 3–5 ]
 *                     │      [ 7–11   ]
 *
 *   merged    [ 1–4  ]│                  ← the result's lanes, set a little apart
 *             ┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─     ← the number line
 *             1 2 3 4 5 6 7 8 9 …
 *
 * Bars are cells in `span` slots. The number line is always timeline-width wide and covers meta
 * `from` to `to`, so a bar's edges sit exactly on its start and end. Faint guides carry each
 * numbered tick up through the lanes. A bar's text goes inside it; a bar too short for that has
 * it just outside, on whichever side has room in the lane, or not at all.
 */
import type { Scene, SceneElement } from '@/engine/core/types';
import type { VizSizes } from '@/theme';

import type { Drawable } from '../../canvas/types';

export type TimelineLayout = { drawables: Drawable[]; width: number; height: number };

type Bar = Extract<SceneElement, { kind: 'cell' }> & {
  slot: { type: 'span'; start: number; end: number; lane: number };
};

const isBar = (element: SceneElement): element is Bar =>
  element.kind === 'cell' && element.slot.type === 'span';

/** The steps ticks may be numbered in, finest first. */
// eslint-disable-next-line @typescript-eslint/no-magic-numbers -- round steps people count in
const TICK_STEPS = [1, 2, 5, 10] as const;

/** The smallest round step whose labels, `labelWidth` wide, don't run into each other. */
const tickStep = (unit: number, labelWidth: number) =>
  TICK_STEPS.find((step) => step * unit >= labelWidth) ?? TICK_STEPS.at(-1)!;

export function layoutTimeline(scene: Scene, sizes: VizSizes): TimelineLayout {
  const meta = scene.meta ?? {};
  const names = String(meta.lanes ?? '').split('|');
  const inputLanes = Number(meta.inputLanes ?? names.length);
  const from = Number(meta.from ?? 0);
  const to = Math.max(from + 1, Number(meta.to ?? 0));
  const bars = scene.elements.filter(isBar);

  const {
    timelineWidth,
    timelineLaneHeight: laneHeight,
    timelineLaneGap,
    timelineNameWidth,
    labelGap,
  } = sizes;
  const textWidth = (text: string, font: number) => text.length * font * sizes.monoAdvance;

  // A gap's margin on the left of the names, and two on the right, where the last tick's number
  // is centred on the end of the line.
  const left = sizes.gap + timelineNameWidth + sizes.gap;
  const right = sizes.gap * 2;
  const unit = timelineWidth / (to - from);
  const x = (value: number) => left + (value - from) * unit;

  const lineLabelHeight = sizes.fontLabel + labelGap;
  const laneTop = (lane: number) =>
    lineLabelHeight +
    lane * (laneHeight + timelineLaneGap) +
    (lane >= inputLanes ? sizes.levelGap : 0);
  const lanesBottom = laneTop(names.length - 1) + laneHeight;
  const axisY = lanesBottom + sizes.gap;
  const tickEnd = axisY + labelGap;

  const widest = textWidth(String(to), sizes.fontIndex) + sizes.gap;
  const step = tickStep(unit, widest);
  const ticks: number[] = [];
  for (let value = Math.ceil(from / step) * step; value <= to; value += step) ticks.push(value);

  const drawables: Drawable[] = [
    {
      kind: 'path',
      id: 'timeline-guides',
      path: ticks.map((tick) => `M ${x(tick)} ${laneTop(0)} V ${axisY}`).join(' '),
      tone: 'line',
      strokeWidth: 'normal',
    },
    {
      kind: 'path',
      id: 'timeline-axis',
      path: [
        `M ${x(from)} ${axisY} H ${x(to)}`,
        ...ticks.map((tick) => `M ${x(tick)} ${axisY} V ${tickEnd}`),
      ].join(' '),
      tone: 'edge',
      strokeWidth: 'normal',
    },
    ...ticks.map((tick): Drawable => ({
      kind: 'text',
      id: `timeline-tick-${tick}`,
      x: x(tick),
      y: tickEnd + labelGap + sizes.fontIndex / 2,
      text: String(tick),
      font: 'index',
      tone: 'muted',
      align: 'center',
    })),
  ];
  names.forEach((name, lane) => {
    if (name === '') return;
    drawables.push({
      kind: 'text',
      id: `timeline-lane-${lane}`,
      x: sizes.gap,
      y: laneTop(lane) + laneHeight / 2,
      text: name,
      font: 'index',
      tone: 'muted',
      align: 'left',
    });
  });

  // Behind the bars, so it never crosses their text.
  if (meta.line !== undefined) {
    const at = x(Number(meta.line));
    const text = String(meta.lineLabel ?? '');
    const half = textWidth(text, sizes.fontLabel) / 2;
    drawables.push(
      {
        kind: 'line',
        id: 'timeline-line',
        x1: at,
        y1: lineLabelHeight,
        x2: at,
        y2: axisY,
        tone: 'signal',
        arrow: false,
      },
      {
        kind: 'text',
        id: 'timeline-line-label',
        // Centred over the line, but never past the drawing's right edge.
        x: Math.min(at, x(to) + right - half),
        y: sizes.fontLabel / 2,
        text,
        font: 'label',
        tone: 'signal-ink',
        align: 'center',
      },
    );
  }

  const texts: Drawable[] = [];
  for (const bar of bars) {
    const { start, end, lane } = bar.slot;
    const y = laneTop(lane);
    drawables.push({
      kind: 'box',
      id: bar.id,
      x: x(start),
      y,
      width: (end - start) * unit,
      height: laneHeight,
      state: bar.state,
      value: '',
    });

    const width = textWidth(bar.value, sizes.fontLabel);
    // Half a label gap each side inside a bar, a whole one beside it.
    const inside = width + labelGap;
    const beside = width + labelGap * 2;
    const others = bars.filter((other) => other !== bar && other.slot.lane === lane);
    /** Whether the stretch of the lane between two points has no other bar in it. */
    const isFree = (a: number, b: number) =>
      a >= left &&
      b <= x(to) + right &&
      others.every((other) => x(other.slot.end) <= a || x(other.slot.start) >= b);
    const centre = (() => {
      if ((end - start) * unit >= inside) return x((start + end) / 2);
      if (isFree(x(end), x(end) + beside)) return x(end) + beside / 2;
      if (isFree(x(start) - beside, x(start))) return x(start) - beside / 2;
      return undefined;
    })();
    if (centre === undefined) continue;
    texts.push({
      kind: 'text',
      id: `${bar.id}-text`,
      x: centre,
      y: y + laneHeight / 2,
      text: bar.value,
      font: 'label',
      tone: bar.state === 'dimmed' ? 'muted' : 'ink',
      align: 'center',
    });
  }

  return {
    drawables: [...drawables, ...texts],
    width: left + timelineWidth + right,
    height: tickEnd + labelGap + sizes.fontIndex,
  };
}
