import { describe, it, expect } from 'vitest';
import { config } from '@/config';
import { parseWords } from './words-input';

describe('parseWords', () => {
  it('reads two words in capitals, split by spaces or a comma', () => {
    expect(parseWords(' stone  longest ')).toEqual({ ok: true, a: 'STONE', b: 'LONGEST' });
    expect(parseWords('abc,abd')).toEqual({ ok: true, a: 'ABC', b: 'ABD' });
  });

  it('explains the wrong number of words, non-letters and long words', () => {
    expect(parseWords('')).toEqual({ ok: false, problem: 'Type two words, like STONE LONGEST.' });
    expect(parseWords('one two three')).toMatchObject({ ok: false });
    expect(parseWords('R2D2 droid')).toEqual({
      ok: false,
      problem: 'Words are made of letters only, like STONE.',
    });
    const long = 'A'.repeat(config.dynamicProgramming.lcs.maxLength + 1);
    expect(parseWords(`${long} B`)).toEqual({
      ok: false,
      problem: `At most ${config.dynamicProgramming.lcs.maxLength} letters a word, so the table fits.`,
    });
  });
});
