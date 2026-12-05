import { z } from 'zod';

import { config } from '@/config';

const { maxLength } = config.dynamicProgramming.lcs;

const WordSchema = z
  .string()
  .regex(/^[A-Za-z]+$/, 'Words are made of letters only, like STONE.')
  .max(maxLength, `At most ${maxLength} letters a word, so the table fits.`);

export type ParsedWords = { ok: true; a: string; b: string } | { ok: false; problem: string };

/** Checks two typed words for the longest common subsequence (F-606): letters only, in capitals. */
export function parseWords(text: string): ParsedWords {
  const words = text
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (words.length !== 2) return { ok: false, problem: 'Type two words, like STONE LONGEST.' };
  for (const word of words) {
    const parsed = WordSchema.safeParse(word);
    if (!parsed.success) {
      return { ok: false, problem: parsed.error.issues[0]?.message ?? 'Use two words.' };
    }
  }
  const [a, b] = words.map((word) => word.toUpperCase()) as [string, string];
  return { ok: true, a, b };
}
