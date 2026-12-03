import { describe, it, expect } from 'vitest';
import { parseNode } from './node-input';

describe('parseNode', () => {
  it('accepts one node letter in either case, ignoring spaces around it', () => {
    expect(parseNode(' c ')).toEqual({ ok: true, node: 'C' });
    expect(parseNode('J')).toEqual({ ok: true, node: 'J' });
  });

  it('explains empty, unknown and long nodes', () => {
    expect(parseNode('')).toEqual({ ok: false, problem: 'Type a node first, like A.' });
    expect(parseNode('K')).toEqual({ ok: false, problem: 'Nodes are single letters, A to J.' });
    expect(parseNode('AB')).toEqual({ ok: false, problem: 'Nodes are single letters, A to J.' });
  });
});
