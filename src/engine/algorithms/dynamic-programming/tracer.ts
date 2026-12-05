import { runTrace, type Tracer } from '../../core/tracer';
import type { Trace } from '../../core/types';
import { describeDp } from './describe';
import type { DpModel } from './model';
import { dpToScene, type DpAnnotations } from './to-scene';

export type DpTracer<M extends DpModel = DpModel> = Tracer<M, DpAnnotations>;

/** Runs one operation on a table: the trace to play, and the table to continue from. */
export function runDp<M extends DpModel, Result>(
  operation: string,
  model: M,
  run: (t: DpTracer<M>) => Result,
): { trace: Trace<Result>; model: M } {
  return runTrace({ operation, model, toScene: dpToScene, describe: describeDp }, run);
}

/** "once", "twice", "3 times": how often something was worked out. */
export const timesText = (count: number) =>
  count === 1 ? 'once' : count === 2 ? 'twice' : `${count} times`;
