'use client';

/**
 * One SVG element per drawable kind (docs/tech-stack.md §6.1). Position, size and opacity are
 * Motion values that Motion animates frame by frame; colours are `var(--color-…)` references
 * that CSS transitions, so a state change and a theme switch both cross-fade.
 */
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, type CSSProperties } from 'react';

import { colorVar, type VizSizes } from '@/theme';

import { boxPaint, STATE_PAINT } from '../state-style';
import type { LineEnds } from './line-start';
import { measureText } from './measure';
import { mixPath, sameShape, splitPath } from './path-tween';
import type { CanvasTimings } from './timing';
import {
  cssEase,
  FADE_EASE,
  MOVE_EASE,
  seconds,
  TransformGroup,
  useArcLift,
  useTween,
} from './tween';
import type {
  BoxDrawable,
  CalloutDrawable,
  Drawable,
  LineDrawable,
  PathDrawable,
  TextDrawable,
} from './types';

export type DrawableContext = { sizes: VizSizes; timings: CanvasTimings };

type Props<D> = {
  drawable: D;
  exiting: boolean;
  context: DrawableContext;
  /** Where a line starts from when it's new (./line-start.ts). Only read as it mounts. */
  start?: LineEnds;
};

/** Colour changes (and the theme switch) cross-fade over the highlight duration. */
function paintTransition(timings: CanvasTimings): CSSProperties {
  return {
    transitionProperty: 'fill, stroke, stroke-width, opacity',
    transitionDuration: `${timings.highlight}ms`,
    transitionTimingFunction: cssEase(FADE_EASE),
  };
}

/** 0 → 1 on mount, → 0 while exiting. */
function usePresence(exiting: boolean, timings: CanvasTimings) {
  return useTween(exiting ? 0 : 1, exiting ? timings.exit : timings.enter, FADE_EASE, 0);
}

const MONO = 'font-mono';

/* Box: cells and nodes --------------------------------------------------------------------------- */
function Box({ drawable, exiting, context }: Props<BoxDrawable>) {
  const { sizes, timings } = context;
  const paint = STATE_PAINT[drawable.state];
  const x = useTween(drawable.x, timings.move, MOVE_EASE);
  const y = useTween(drawable.y, timings.move, MOVE_EASE);
  const width = useTween(drawable.width, timings.move, MOVE_EASE);
  const height = useTween(drawable.height, timings.move, MOVE_EASE);
  const lift = useArcLift(drawable.x, drawable.arc ?? false, sizes.swapArc, timings.move);
  const presence = usePresence(exiting, timings);
  const look = boxPaint(drawable.state, sizes);
  const dim = useTween(look.opacity, timings.highlight, FADE_EASE);
  const stroke = look.strokeWidth;
  const round = drawable.round ?? false;
  const { enterScale } = timings;

  // Scale around the box's centre, so a new box grows in place.
  const transform = useTransform(() => {
    const w = width.get();
    const h = height.get();
    const scale = enterScale + (1 - enterScale) * presence.get();
    return (
      `translate(${x.get() + w / 2} ${y.get() + lift.get() + h / 2}) ` +
      `scale(${scale}) translate(${-w / 2} ${-h / 2})`
    );
  });
  const opacity = useTransform(() => presence.get() * dim.get());
  // The stroke sits inside the box, so an active border doesn't make it bigger.
  const innerWidth = useTransform(() => width.get() - stroke);
  const innerHeight = useTransform(() => height.get() - stroke);
  const radius = useTransform(() => (round ? (height.get() - stroke) / 2 : sizes.radius));
  const centreX = useTransform(() => width.get() / 2);
  // A value with a detail line: the two lines are centred as a block.
  const detailHalf = drawable.detail ? sizes.fontDetail / 2 : 0;
  const valueY = useTransform(() => height.get() / 2 - detailHalf);
  const detailY = useTransform(() => height.get() / 2 + sizes.fontValue / 2);
  const transition = paintTransition(timings);

  return (
    <TransformGroup transform={transform} opacity={opacity}>
      <motion.rect
        x={stroke / 2}
        y={stroke / 2}
        width={innerWidth}
        height={innerHeight}
        rx={radius}
        style={{ ...transition, ...look.style }}
      />
      <motion.text
        x={centreX}
        y={valueY}
        textAnchor="middle"
        dominantBaseline="central"
        className={`${MONO} font-medium`}
        style={{ ...transition, fill: colorVar(paint.text), fontSize: sizes.fontValue }}
      >
        {drawable.value}
      </motion.text>
      {drawable.detail ? (
        <motion.text
          x={centreX}
          y={detailY}
          textAnchor="middle"
          dominantBaseline="central"
          className={MONO}
          style={{ ...transition, fill: colorVar('muted'), fontSize: sizes.fontDetail }}
        >
          {drawable.detail}
        </motion.text>
      ) : null}
    </TransformGroup>
  );
}

/* Text: labels, indices, pointer names ----------------------------------------------------------- */
const ANCHOR = { left: 'start', center: 'middle', right: 'end' } as const;

function Text({ drawable, exiting, context }: Props<TextDrawable>) {
  const { sizes, timings } = context;
  const x = useTween(drawable.x, timings.move, MOVE_EASE);
  const y = useTween(drawable.y, timings.move, MOVE_EASE);
  const opacity = usePresence(exiting, timings);
  const font = {
    label: { size: sizes.fontLabel, weight: 'font-medium' },
    index: { size: sizes.fontIndex, weight: 'font-normal' },
    value: { size: sizes.fontValue, weight: 'font-medium' },
  }[drawable.font];
  return (
    <motion.text
      x={x}
      y={y}
      textAnchor={ANCHOR[drawable.align]}
      dominantBaseline="central"
      className={`${MONO} ${font.weight}`}
      style={{
        ...paintTransition(timings),
        opacity,
        fill: colorVar(drawable.tone),
        fontSize: font.size,
      }}
    >
      {drawable.text}
    </motion.text>
  );
}

/* Line: edges and pointer arrows ----------------------------------------------------------------- */
// eslint-disable-next-line @typescript-eslint/no-magic-numbers -- degrees to radians
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function Line({ drawable, exiting, context, start }: Props<LineDrawable>) {
  const { sizes, timings } = context;
  const x1 = useTween(drawable.x1, timings.move, MOVE_EASE, start?.x1);
  const y1 = useTween(drawable.y1, timings.move, MOVE_EASE, start?.y1);
  const x2 = useTween(drawable.x2, timings.move, MOVE_EASE, start?.x2);
  const y2 = useTween(drawable.y2, timings.move, MOVE_EASE, start?.y2);
  const opacity = usePresence(exiting, timings);
  const size = sizes.arrowSize;
  const spread = toRadians(sizes.arrowAngle);
  const head = useTransform(() => {
    const tipX = x2.get();
    const tipY = y2.get();
    const angle = Math.atan2(tipY - y1.get(), tipX - x1.get()) + Math.PI;
    const point = (turn: number) =>
      `${tipX + size * Math.cos(angle + turn)} ${tipY + size * Math.sin(angle + turn)}`;
    return `M ${point(-spread)} L ${tipX} ${tipY} L ${point(spread)}`;
  });
  const style: CSSProperties = {
    ...paintTransition(timings),
    fill: 'none',
    stroke: colorVar(drawable.tone),
    strokeWidth: sizes.edgeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  return (
    <motion.g style={{ opacity }}>
      <motion.line x1={x1} y1={y1} x2={x2} y2={y2} style={style} />
      {drawable.arrow ? <motion.path d={head} style={style} /> : null}
    </motion.g>
  );
}

/* Path: containers, ground lines and curves -------------------------------------------------------- */

/** A path's `d`, moving with the elements when it changes shape-for-shape (path-tween.ts). */
function usePathTween(d: string, ms: number): MotionValue<string> {
  const value = useMotionValue(d);
  const shown = useRef(d);
  useEffect(() => {
    const from = splitPath(shown.current);
    const to = splitPath(d);
    if (ms <= 0 || !sameShape(from, to)) {
      shown.current = d;
      value.jump(d);
      return;
    }
    const controls = animate(0, 1, {
      duration: seconds(ms),
      ease: [...MOVE_EASE],
      onUpdate: (t) => {
        shown.current = mixPath(from, to, t);
        value.set(shown.current);
      },
    });
    return () => controls.stop();
  }, [d, ms, value]);
  return value;
}

function Path({ drawable, exiting, context }: Props<PathDrawable>) {
  const { sizes, timings } = context;
  const opacity = usePresence(exiting, timings);
  const d = usePathTween(drawable.path, timings.move);
  return (
    <motion.path
      d={d}
      style={{
        ...paintTransition(timings),
        opacity,
        fill: 'none',
        stroke: colorVar(drawable.tone),
        strokeWidth:
          drawable.strokeWidth === 'active' ? sizes.borderWidthActive : sizes.borderWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }}
    />
  );
}

/* Callout: a note on a chip ---------------------------------------------------------------------- */
function Callout({ drawable, exiting, context }: Props<CalloutDrawable>) {
  const { sizes, timings } = context;
  // monoAdvance is in ems: one character's width at this font size.
  const advance = sizes.monoAdvance * sizes.fontCallout;
  const textWidth = measureText(
    drawable.text,
    { size: sizes.fontCallout, weight: 'medium' },
    advance,
  );
  const width = textWidth + 2 * sizes.calloutPadX;
  const height = sizes.fontCallout + 2 * sizes.calloutPadY;
  const x = useTween(drawable.x, timings.move, MOVE_EASE);
  const y = useTween(drawable.y - height / 2, timings.move, MOVE_EASE);
  const opacity = usePresence(exiting, timings);
  const transform = useTransform(() => `translate(${x.get()} ${y.get()})`);
  const transition = paintTransition(timings);
  return (
    <TransformGroup transform={transform} opacity={opacity}>
      <rect
        width={width}
        height={height}
        rx={sizes.radius}
        style={{ ...transition, fill: colorVar('signal-soft') }}
      />
      <text
        x={sizes.calloutPadX}
        y={height / 2}
        dominantBaseline="central"
        className={`${MONO} font-medium`}
        style={{ ...transition, fill: colorVar('ink'), fontSize: sizes.fontCallout }}
      >
        {drawable.text}
      </text>
    </TransformGroup>
  );
}

/** One drawable, in a group named by its id (for tests, and to find it in devtools). */
export function DrawableView(props: Props<Drawable>) {
  return <g data-id={props.drawable.id}>{drawableBody(props)}</g>;
}

function drawableBody(props: Props<Drawable>) {
  const { drawable } = props;
  switch (drawable.kind) {
    case 'box':
      return <Box {...props} drawable={drawable} />;
    case 'text':
      return <Text {...props} drawable={drawable} />;
    case 'line':
      return <Line {...props} drawable={drawable} />;
    case 'path':
      return <Path {...props} drawable={drawable} />;
    case 'callout':
      return <Callout {...props} drawable={drawable} />;
  }
}
