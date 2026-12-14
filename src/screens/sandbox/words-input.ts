import { z } from 'zod';

import { config } from '@/config';

const { maxLength } = config.dynamicProgramming.lcs;
const { maxWordLength } = config.patterns.hashMap;
const { maxLetters } = config.patterns.backtracking;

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

const OneWordSchema = z
  .string()
  .trim()
  .min(1, 'Type a word first, like SWISS.')
  .regex(/^[A-Za-z]+$/, 'A word is made of letters only, like SWISS.')
  .max(maxWordLength, `At most ${maxWordLength} letters, so every letter fits.`);

export type ParsedWord = { ok: true; word: string } | { ok: false; problem: string };

/** Checks one typed word (first unique character): letters only, in capitals. */
export function parseWord(text: string): ParsedWord {
  const parsed = OneWordSchema.safeParse(text);
  if (!parsed.success) {
    return { ok: false, problem: parsed.error.issues[0]?.message ?? 'Use one word.' };
  }
  return { ok: true, word: parsed.data.toUpperCase() };
}

const LettersSchema = z
  .string()
  .transform((text) => text.replaceAll(/[\s,]+/g, '').toUpperCase())
  .pipe(
    z
      .string()
      .regex(/^[A-Z]*$/, 'Use letters only, like ABC.')
      .max(maxLetters, `At most ${maxLetters} letters, so the tree fits.`)
      .refine((word) => new Set(word).size === word.length, 'Use each letter once, like ABC.'),
  );

/** Checks a few different letters to choose from (backtracking). None is fine too. */
export function parseLetters(text: string): ParsedWord {
  const parsed = LettersSchema.safeParse(text);
  if (!parsed.success) {
    return { ok: false, problem: parsed.error.issues[0]?.message ?? 'Use a few letters.' };
  }
  return { ok: true, word: parsed.data };
}
