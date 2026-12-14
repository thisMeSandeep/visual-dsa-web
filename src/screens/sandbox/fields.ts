/**
 * The dock's text fields (F-601): which ones a sandbox input kind needs, and how each one's text
 * becomes operation input. Pure, so the rules are tested without the screen.
 */
import { config } from '@/config';
import type { SANDBOX_INPUTS } from '@/content/schema';
import type { Rng } from '@/engine/core/rng';

import { parseDays, parseRotation, parseTargetSum } from './count-input';
import { parseExpression } from './expression-input';
import { parseIndex, parseOptionalIndex } from './index-input';
import { parseInterval, parseIntervals, randomIntervals } from './intervals-input';
import { parseKey } from './key-input';
import { parseItem, parseNode } from './node-input';
import { parseTarget, parseTreeNode, parseValue } from './value-input';
import {
  parseChoiceNumbers,
  parseSignedValues,
  parseValues,
  parseWeights,
  randomChoiceNumbers,
  randomRepeatedValues,
  randomSignedValues,
  randomValues,
  randomWeights,
} from './values-input';
import { parseLetters, parseWord, parseWords } from './words-input';

export type SandboxInput = (typeof SANDBOX_INPUTS)[number];

export type FieldId =
  | 'from'
  | 'to'
  | 'index'
  | 'left'
  | 'right'
  | 'loop'
  | 'rotation'
  | 'days'
  | 'weights'
  | 'target'
  | 'targetSum'
  | 'p'
  | 'q'
  | 'key'
  | 'value'
  | 'expression'
  | 'values'
  | 'repeatedValues'
  | 'signedValues'
  | 'intervals'
  | 'newInterval'
  | 'words'
  | 'word'
  | 'letters'
  | 'itemA'
  | 'itemB'
  | 'choiceNumbers';

/** A field's text read as operation input, or what's wrong with it. */
export type FieldRead =
  { ok: true; input: Record<string, unknown> } | { ok: false; problem: string };

export type FieldSpec = {
  label: string;
  placeholder: string;
  /** The on-screen keyboard a phone shows. */
  inputMode: 'numeric' | 'text';
  /** Width in the dock: a short code or a whole row. */
  wide: boolean;
  read: (text: string) => FieldRead;
  /** Fills the field with something valid, from a button with this label. */
  random?: { label: string; fill: (rng: Rng) => string };
  /** A value is used up by its operation; an index, a key or an expression stays to run again. */
  clearsAfterRun?: boolean;
};

const { min, max } = config.engine.valueRange;
const signed = config.patterns.prefixSums.valueRange;
const ship = config.patterns.modifiedBinarySearch;
const choices = config.patterns.backtracking;

const as =
  <Parsed extends { ok: boolean; problem?: string }>(
    parse: (text: string) => Parsed,
    pick: (parsed: Parsed & { ok: true }) => Record<string, unknown>,
  ) =>
  (text: string): FieldRead => {
    const parsed = parse(text);
    return parsed.ok
      ? { ok: true, input: pick(parsed as Parsed & { ok: true }) }
      : { ok: false, problem: parsed.problem ?? '' };
  };

export const FIELDS: Readonly<Record<FieldId, FieldSpec>> = {
  // Numbers first: the fields after them (a target, a range of indices) refer to them.
  values: {
    label: 'Numbers',
    placeholder: '5 3 8 1',
    inputMode: 'text',
    wide: true,
    read: as(parseValues, (parsed) => ({ values: parsed.values })),
    random: { label: 'Random numbers', fill: randomValues },
  },
  repeatedValues: {
    label: 'Numbers',
    placeholder: '4 1 4 2 1 4',
    inputMode: 'text',
    wide: true,
    read: as(parseValues, (parsed) => ({ values: parsed.values })),
    random: { label: 'Random numbers', fill: randomRepeatedValues },
  },
  signedValues: {
    label: `Numbers (${signed.min} to ${signed.max})`,
    placeholder: '3 -1 4 1',
    inputMode: 'text',
    wide: true,
    read: as(parseSignedValues, (parsed) => ({ values: parsed.values })),
    random: { label: 'Random numbers', fill: randomSignedValues },
  },
  weights: {
    label: `Weights (${ship.weightRange.min} to ${ship.weightRange.max})`,
    placeholder: '2 3 1 2 4',
    inputMode: 'text',
    wide: true,
    read: as(parseWeights, (parsed) => ({ weights: parsed.values })),
    random: { label: 'Random weights', fill: randomWeights },
  },
  choiceNumbers: {
    label: `Numbers (up to ${choices.numbers.max})`,
    placeholder: '2 3 5 6',
    inputMode: 'text',
    wide: true,
    read: as(parseChoiceNumbers, (parsed) => ({ values: parsed.values })),
    random: { label: 'Random numbers', fill: randomChoiceNumbers },
  },
  itemA: {
    label: 'Item a',
    placeholder: 'A',
    inputMode: 'text',
    wide: false,
    read: as(parseItem, (parsed) => ({ a: parsed.node })),
  },
  itemB: {
    label: 'Item b',
    placeholder: 'B',
    inputMode: 'text',
    wide: false,
    read: as(parseItem, (parsed) => ({ b: parsed.node })),
  },
  letters: {
    label: `Letters (up to ${choices.maxLetters})`,
    placeholder: 'ABC',
    inputMode: 'text',
    wide: true,
    read: as(parseLetters, (parsed) => ({ word: parsed.word })),
  },
  intervals: {
    label: 'Intervals',
    placeholder: '3-5, 1-4, 8-10',
    inputMode: 'text',
    wide: true,
    read: as(parseIntervals, (parsed) => ({ intervals: parsed.intervals })),
    random: { label: 'Random intervals', fill: randomIntervals },
  },
  newInterval: {
    label: 'New interval',
    placeholder: '6-9',
    inputMode: 'text',
    wide: false,
    read: as(parseInterval, (parsed) => ({ added: parsed.interval })),
  },
  from: {
    label: 'From',
    placeholder: 'A',
    inputMode: 'text',
    wide: false,
    read: as(parseNode, (parsed) => ({ from: parsed.node })),
  },
  to: {
    label: 'To',
    placeholder: 'E',
    inputMode: 'text',
    wide: false,
    read: as(parseNode, (parsed) => ({ to: parsed.node })),
  },
  index: {
    label: 'Index',
    placeholder: '0',
    inputMode: 'numeric',
    wide: false,
    read: as(parseIndex, (parsed) => ({ index: parsed.index })),
  },
  left: {
    label: 'From index',
    placeholder: '1',
    inputMode: 'numeric',
    wide: false,
    read: as(parseIndex, (parsed) => ({ left: parsed.index })),
  },
  right: {
    label: 'To index',
    placeholder: '3',
    inputMode: 'numeric',
    wide: false,
    read: as(parseIndex, (parsed) => ({ right: parsed.index })),
  },
  rotation: {
    label: 'Rotate by',
    placeholder: '3',
    inputMode: 'numeric',
    wide: false,
    read: as(parseRotation, (parsed) => ({ rotation: parsed.count })),
  },
  days: {
    label: 'Days',
    placeholder: '3',
    inputMode: 'numeric',
    wide: false,
    read: as(parseDays, (parsed) => ({ days: parsed.count })),
  },
  loop: {
    label: 'Loop back to index',
    placeholder: 'none',
    inputMode: 'numeric',
    wide: false,
    read: as(parseOptionalIndex, (parsed) =>
      parsed.index === undefined ? {} : { loop: parsed.index },
    ),
  },
  target: {
    label: 'Node',
    placeholder: 'Value in the list',
    inputMode: 'numeric',
    wide: false,
    read: as(parseTarget, (parsed) => ({ target: parsed.value })),
  },
  targetSum: {
    label: 'Target sum',
    placeholder: '12',
    inputMode: 'numeric',
    wide: false,
    read: as(parseTargetSum, (parsed) => ({ target: parsed.count })),
  },
  p: {
    label: 'Node p',
    placeholder: '6',
    inputMode: 'numeric',
    wide: false,
    read: as(parseTreeNode, (parsed) => ({ p: parsed.value })),
  },
  q: {
    label: 'Node q',
    placeholder: '9',
    inputMode: 'numeric',
    wide: false,
    read: as(parseTreeNode, (parsed) => ({ q: parsed.value })),
  },
  key: {
    label: 'Key',
    placeholder: 'Ann',
    inputMode: 'text',
    wide: false,
    read: as(parseKey, (parsed) => ({ key: parsed.key })),
  },
  value: {
    label: `Value (${min}–${max})`,
    placeholder: `${min}–${max}`,
    inputMode: 'numeric',
    wide: false,
    read: as(parseValue, (parsed) => ({ value: parsed.value })),
    random: { label: 'Random value', fill: (rng) => String(rng.int(min, max)) },
    clearsAfterRun: true,
  },
  expression: {
    label: 'Expression',
    placeholder: '(1+2)*3',
    inputMode: 'text',
    wide: true,
    read: as(parseExpression, (parsed) => ({ expression: parsed.expression })),
  },
  words: {
    label: 'Two words',
    placeholder: 'STONE LONGEST',
    inputMode: 'text',
    wide: true,
    read: as(parseWords, (parsed) => ({ a: parsed.a, b: parsed.b })),
  },
  word: {
    label: 'Word',
    placeholder: 'SWISS',
    inputMode: 'text',
    wide: true,
    read: as(parseWord, (parsed) => ({ word: parsed.word })),
  },
};

/**
 * The fields an input kind reads, in dock order. Exhaustive: a new kind in SANDBOX_INPUTS fails
 * typecheck here until the dock supports it.
 */
export function fieldsFor(input: SandboxInput | undefined): readonly FieldId[] {
  switch (input) {
    case undefined:
    case 'slider':
      return [];
    case 'value':
      return ['value'];
    case 'index':
      return ['index'];
    case 'index-value':
      return ['index', 'value'];
    case 'target-value':
      return ['target', 'value'];
    case 'key':
      return ['key'];
    case 'key-value':
      return ['key', 'value'];
    case 'expression':
      return ['expression'];
    case 'values':
      return ['values'];
    case 'node':
      return ['from'];
    case 'node-node':
      return ['from', 'to'];
    case 'words':
      return ['words'];
    case 'values-value':
      return ['values', 'value'];
    case 'word':
      return ['word'];
    case 'signed-values':
      return ['signedValues'];
    case 'signed-values-range':
      return ['signedValues', 'left', 'right'];
    case 'signed-values-value':
      return ['signedValues', 'value'];
    case 'values-loop':
      return ['values', 'loop'];
    case 'values-range':
      return ['values', 'left', 'right'];
    case 'values-rotation-value':
      return ['values', 'rotation', 'value'];
    case 'weights-days':
      return ['weights', 'days'];
    case 'repeated-values':
      return ['repeatedValues'];
    case 'target-sum':
      return ['targetSum'];
    case 'two-values':
      return ['p', 'q'];
    case 'intervals':
      return ['intervals'];
    case 'intervals-interval':
      return ['intervals', 'newInterval'];
    case 'letters':
      return ['letters'];
    case 'numbers-target':
      return ['choiceNumbers', 'targetSum'];
    case 'item':
      return ['itemA'];
    case 'item-item':
      return ['itemA', 'itemB'];
    default: {
      const unhandled: never = input;
      throw new Error(`No dock fields for "${String(unhandled)}"`);
    }
  }
}

const ORDER = Object.keys(FIELDS) as FieldId[];

/** Every field a tool's operations read, once each, in dock order. */
export const toolFields = (inputs: readonly (SandboxInput | undefined)[]): FieldId[] => {
  const used = new Set(inputs.flatMap(fieldsFor));
  return ORDER.filter((id) => used.has(id));
};

export type ReadResult =
  | { ok: true; input: Record<string, unknown> }
  | { ok: false; problems: Partial<Record<FieldId, string>> };

/** Reads every field an operation needs, so all their problems show at once. */
export function readFields(
  input: SandboxInput | undefined,
  texts: Partial<Record<FieldId, string>>,
): ReadResult {
  const read: Record<string, unknown> = {};
  const problems: Partial<Record<FieldId, string>> = {};
  for (const id of fieldsFor(input)) {
    const result = FIELDS[id].read(texts[id] ?? '');
    if (result.ok) Object.assign(read, result.input);
    else problems[id] = result.problem;
  }
  return Object.keys(problems).length > 0 ? { ok: false, problems } : { ok: true, input: read };
}
