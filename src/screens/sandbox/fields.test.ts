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

  it('reports every bad field at once', () => {
    const result = readFields('key-value', { key: '', value: 'abc' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.problems).sort()).toEqual(['key', 'value']);
  });
});
