import { describe, expect, it } from 'vitest';

import { SANDBOX_INPUTS } from '@/content/schema';

import { fieldsFor, readFields, toolFields } from './fields';

describe('sandbox fields', () => {
  it('knows the fields of every input kind', () => {
    for (const input of SANDBOX_INPUTS) expect(() => fieldsFor(input)).not.toThrow();
    expect(fieldsFor('key-value')).toEqual(['key', 'value']);
    expect(fieldsFor('node-node')).toEqual(['from', 'to']);
    expect(fieldsFor('words')).toEqual(['words']);
    expect(fieldsFor('values-value')).toEqual(['values', 'value']);
    expect(fieldsFor('word')).toEqual(['word']);
    expect(fieldsFor('signed-values-range')).toEqual(['signedValues', 'left', 'right']);
    expect(fieldsFor('signed-values-value')).toEqual(['signedValues', 'value']);
    expect(fieldsFor(undefined)).toEqual([]);
  });

  it('lists a tool’s fields once each, in dock order', () => {
    expect(toolFields(['value', 'index-value', 'index', undefined])).toEqual(['index', 'value']);
  });

  it('reads an operation’s fields into its input', () => {
    expect(readFields('index-value', { index: '2', value: '7' })).toEqual({
      ok: true,
      input: { index: 2, value: '7' },
    });
  });

  it('reads signed numbers and a range of indices', () => {
    expect(
      readFields('signed-values-range', { signedValues: '3 -1 4', left: '0', right: '2' }),
    ).toEqual({ ok: true, input: { values: ['3', '-1', '4'], left: 0, right: 2 } });
  });

  it('reads an empty loop index as no loop', () => {
    expect(readFields('values-loop', { values: '1 2 3', loop: '' })).toEqual({
      ok: true,
      input: { values: ['1', '2', '3'] },
    });
    expect(readFields('values-loop', { values: '1 2 3', loop: '1' })).toEqual({
      ok: true,
      input: { values: ['1', '2', '3'], loop: 1 },
    });
  });

  it('reads a target sum, and two nodes by value', () => {
    expect(fieldsFor('target-sum')).toEqual(['targetSum']);
    expect(readFields('target-sum', { targetSum: '120' })).toEqual({
      ok: true,
      input: { target: 120 },
    });
    expect(fieldsFor('two-values')).toEqual(['p', 'q']);
    expect(readFields('two-values', { p: '6', q: ' 9 ' })).toEqual({
      ok: true,
      input: { p: '6', q: '9' },
    });
    const empty = readFields('two-values', { p: '6' });
    expect(empty).toEqual({ ok: false, problems: { q: 'Type the value of a node in the tree.' } });
  });

  it('reads one union-find item, or two', () => {
    expect(fieldsFor('item')).toEqual(['itemA']);
    expect(readFields('item-item', { itemA: ' b ', itemB: 'D' })).toEqual({
      ok: true,
      input: { a: 'B', b: 'D' },
    });
    expect(readFields('item-item', { itemA: 'AB', itemB: '' })).toEqual({
      ok: false,
      problems: { itemA: 'Type one letter, like A.', itemB: 'Type one letter, like A.' },
    });
  });

  it('reads letters, even none, and numbers with a target', () => {
    expect(readFields('letters', { letters: 'abc' })).toEqual({ ok: true, input: { word: 'ABC' } });
    expect(readFields('letters', { letters: '' })).toEqual({ ok: true, input: { word: '' } });
    expect(fieldsFor('numbers-target')).toEqual(['choiceNumbers', 'targetSum']);
    expect(readFields('numbers-target', { choiceNumbers: '2 3 5', targetSum: '8' })).toEqual({
      ok: true,
      input: { values: ['2', '3', '5'], target: 8 },
    });
  });

  it('reads intervals, and one more to insert', () => {
    expect(fieldsFor('intervals')).toEqual(['intervals']);
    expect(readFields('intervals', { intervals: '3-5, 1-4' })).toEqual({
      ok: true,
      input: {
        intervals: [
          [3, 5],
          [1, 4],
        ],
      },
    });
    expect(fieldsFor('intervals-interval')).toEqual(['intervals', 'newInterval']);
    expect(readFields('intervals-interval', { intervals: '1-3', newInterval: '2-6' })).toEqual({
      ok: true,
      input: { intervals: [[1, 3]], added: [2, 6] },
    });
    expect(readFields('intervals-interval', { intervals: '1-3' })).toMatchObject({
      ok: false,
      problems: { newInterval: expect.stringMatching(/one interval/) },
    });
  });

  it('reports every bad field at once', () => {
    const result = readFields('key-value', { key: '', value: 'abc' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.problems).sort()).toEqual(['key', 'value']);
  });
});
