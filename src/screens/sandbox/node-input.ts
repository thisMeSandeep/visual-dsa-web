import { z } from 'zod';

import { config } from '@/config';

const { labels } = config.graph;
const first = labels[0];
const last = labels[labels.length - 1];

const NodeTextSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, `Type a node first, like ${first}.`)
  .refine(
    (text) => text.length === 1 && labels.includes(text),
    `Nodes are single letters, ${first} to ${last}.`,
  );

export type ParsedNode = { ok: true; node: string } | { ok: false; problem: string };

/** Checks a typed graph node (F-606): one letter, in either case. */
export function parseNode(text: string): ParsedNode {
  const parsed = NodeTextSchema.safeParse(text);
  if (!parsed.success) {
    return {
      ok: false,
      problem: parsed.error.issues[0]?.message ?? `Use a letter, like ${first}.`,
    };
  }
  return { ok: true, node: parsed.data };
}

/** Checks a typed union-find item: one letter, in either case. The canvas says if it isn't there. */
export function parseItem(text: string): ParsedNode {
  const item = text.trim().toUpperCase();
  return /^[A-Z]$/.test(item)
    ? { ok: true, node: item }
    : { ok: false, problem: `Type one letter, like ${first}.` };
}
