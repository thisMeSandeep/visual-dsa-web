import { describe, it, expect } from 'vitest';
import type { Step } from '../../core/types';
import { createQueue, itemsInOrder, traceDeque, type QueueModel } from './index';

const values = (deque: QueueModel) => itemsInOrder(deque).map((item) => item.value);
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine ?? '-');
const deque = (items: string[], options: { capacity?: number; head?: number } = {}) =>
  createQueue(items, options.capacity ?? 6, {
    deque: true,
    ...(options.head === undefined ? {} : { head: options.head }),
  });

describe('deque', () => {
  it('pushes and pops at both ends in one step each', () => {
    let model = deque(['5', '8']);
    model = traceDeque(model, { type: 'pushBack', value: '9' }).model;
    model = traceDeque(model, { type: 'pushFront', value: '1' }).model;
    expect(values(model)).toEqual(['1', '5', '8', '9']);
    const back = traceDeque(model, { type: 'popBack' });
    expect(back.trace.result).toBe('9');
    expect(lines(back.trace.steps)).toEqual(['read-back', 'pop-back']);
    const front = traceDeque(back.model, { type: 'popFront' });
    expect(front.trace.result).toBe('1');
    expect(values(front.model)).toEqual(['5', '8']);
  });

  it('wraps the front back round to the last slot', () => {
    const { model, trace } = traceDeque(deque(['5', '8']), { type: 'pushFront', value: '1' });
    expect(model.head).toBe(5);
    expect(model.slots[5]?.value).toBe('1');
    expect(trace.steps[0]!.caption).toMatchObject({
      key: 'deque.pushed.front.wrap',
      params: { slot: 5 },
    });
  });

  it('wraps the back round to slot 0', () => {
    const { model, trace } = traceDeque(deque(['5', '8'], { head: 4 }), {
      type: 'pushBack',
      value: '1',
    });
    expect(model.slots[0]?.value).toBe('1');
    expect(trace.steps[0]!.caption).toMatchObject({ key: 'deque.pushed.back.wrap' });
  });

  it('peeks at either end without removing anything', () => {
    const model = deque(['5', '8', '3']);
    expect(traceDeque(model, { type: 'peekFront' }).trace.result).toBe('5');
    const back = traceDeque(model, { type: 'peekBack' });
    expect(back.trace.result).toBe('3');
    expect(back.model).toBe(model);
  });

  it('fails when full or empty', () => {
    const full = deque(['1', '2', '3'], { capacity: 3 });
    expect(traceDeque(full, { type: 'pushFront', value: '4' }).trace.error?.code).toBe(
      'deque.overflow',
    );
    expect(traceDeque(deque([]), { type: 'popBack' }).trace.error?.code).toBe('deque.underflow');
    expect(traceDeque(deque([]), { type: 'peekFront' }).trace.error?.code).toBe('deque.underflow');
  });

  it('labels its ends front and back', () => {
    const scene = traceDeque(deque(['5', '8']), { type: 'peekBack' }).trace.steps[0]!.scene;
    const labels = scene.elements.flatMap((e) => (e.kind === 'pointer' ? [e.label] : []));
    expect(labels).toEqual(['front', 'back']);
    expect(scene.meta).toMatchObject({ structure: 'deque', back: '8' });
    expect(traceDeque(deque(['5', '8']), { type: 'peekBack' }).trace.steps[0]!.a11y).toBe(
      'Deque of 2 items, 6 slots. Front: 5. Back: 8. Front to back: 5, 8.',
    );
  });
});
