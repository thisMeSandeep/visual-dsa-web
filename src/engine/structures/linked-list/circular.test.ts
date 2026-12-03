import { describe, it, expect } from 'vitest';
import type { Step } from '../../core/types';
import { createList, nodeById, order, traceCircular, type ListModel } from './index';

const values = (list: ListModel) => order(list).map((id) => nodeById(list, id)!.value);
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine ?? '-');
const circle = (items: string[]) => createList(items, { circular: true });
const closes = (list: ListModel) =>
  list.head === null || nodeById(list, list.tail)!.next === list.head;

describe('circular linked list', () => {
  it('points the last node back at the head, and keeps a tail', () => {
    const list = circle(['12', '7', '30']);
    expect(list.hasTail).toBe(true);
    expect(closes(list)).toBe(true);
    expect(values(list)).toEqual(['12', '7', '30']);
  });

  it('adds at the head and re-aims the tail at it', () => {
    const { model, trace } = traceCircular(circle(['12', '7']), { type: 'insertHead', value: '4' });
    expect(values(model)).toEqual(['4', '12', '7']);
    expect(closes(model)).toBe(true);
    expect(lines(trace.steps)).toEqual(['circ-create', 'circ-link', 'circ-close', 'circ-head']);
  });

  it('adds at the tail in O(1), closing the circle through the new node', () => {
    const { model } = traceCircular(circle(['12', '7']), { type: 'insertTail', value: '9' });
    expect(values(model)).toEqual(['12', '7', '9']);
    expect(nodeById(model, model.tail)!.value).toBe('9');
    expect(closes(model)).toBe(true);
  });

  it('makes a single node point at itself', () => {
    const { model, trace } = traceCircular(circle([]), { type: 'insertTail', value: '5' });
    const only = nodeById(model, model.head)!;
    expect(only.next).toBe(only.id);
    expect(model.tail).toBe(only.id);
    expect(lines(trace.steps)).toEqual(['circ-create', 'circ-self']);
  });

  it('deletes the head, the tail, a middle node and the only node', () => {
    const list = circle(['1', '2', '3', '4']);
    const head = traceCircular(list, { type: 'delete', value: '1' }).model;
    expect(values(head)).toEqual(['2', '3', '4']);
    expect(closes(head)).toBe(true);
    const tail = traceCircular(list, { type: 'delete', value: '4' }).model;
    expect(values(tail)).toEqual(['1', '2', '3']);
    expect(nodeById(tail, tail.tail)!.value).toBe('3');
    expect(closes(tail)).toBe(true);
    expect(values(traceCircular(list, { type: 'delete', value: '3' }).model)).toEqual([
      '1',
      '2',
      '4',
    ]);
    const only = traceCircular(circle(['5']), { type: 'delete', value: '5' }).model;
    expect(only.head).toBeNull();
    expect(only.nodes).toEqual([]);
  });

  it('fails to delete what is not there', () => {
    expect(traceCircular(circle(['1']), { type: 'delete', value: '9' }).trace.error?.code).toBe(
      'list.not-found',
    );
    expect(traceCircular(circle([]), { type: 'delete', value: '9' }).trace.error?.code).toBe(
      'list.not-found',
    );
  });

  it('traverses once round and stops back at the head', () => {
    const { trace } = traceCircular(circle(['12', '7', '30']), { type: 'traverse' });
    expect(lines(trace.steps)).toEqual(['circ-visit', 'circ-visit', 'circ-visit', 'circ-back']);
  });

  it('searches once round the circle', () => {
    expect(traceCircular(circle(['12', '7']), { type: 'search', value: '7' }).trace.result).toBe(
      '7',
    );
    const missing = traceCircular(circle(['12', '7']), { type: 'search', value: '9' });
    expect(lines(missing.trace.steps)).toEqual(['circ-walk', 'circ-walk', 'circ-missing']);
  });

  it('takes turns: the head is served and moves to the back', () => {
    let list = circle(['Sam', 'Kat', 'Leo']);
    const served: string[] = [];
    for (let turn = 0; turn < 4; turn++) {
      const { model, trace } = traceCircular(list, { type: 'rotate' });
      served.push(String(trace.result ?? ''));
      list = model;
    }
    expect(served).toEqual(['Sam', 'Kat', 'Leo', 'Sam']);
    expect(values(list)).toEqual(['Kat', 'Leo', 'Sam']);
    expect(closes(list)).toBe(true);
  });

  it('says it is circular in its scene and description', () => {
    const scene = traceCircular(circle(['12', '7']), { type: 'traverse' }).trace.steps[0]!;
    expect(scene.scene.meta?.circular).toBe('yes');
    expect(scene.a11y).toContain(
      'Circular linked list of 2 nodes. From the head: 12, 7, then back to 12.',
    );
  });
});
