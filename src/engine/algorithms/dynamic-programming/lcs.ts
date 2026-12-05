/**
 * Longest common subsequence (ALGORITHM-CATALOG A12): the longest word whose letters appear, in
 * order, in both words (not necessarily side by side). Cell (i, j) is the answer for the first i
 * letters of `a` and the first j of `b`. When the two last letters match, it's one more than the
 * cell up and to the left; when they don't, one of them isn't used, so it's the larger of the cell
 * above and the cell to the left. Reading back from the bottom-right retraces those choices.
 *
 * Code line ids: lcs-start, lcs-match, lcs-differ, lcs-answer, lcs-back-match, lcs-back-move,
 * lcs-word. Caption keys: the `dp.lcs.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import { notFilled } from './knapsack';
import { cleared, createLcs, numberAt, withCell, type CellAt, type LcsModel } from './model';
import { cellKey } from './to-scene';
import { runDp, type DpTracer } from './tracer';

type LcsTracer = DpTracer<LcsModel>;

const states = (entries: readonly (readonly [CellAt, ElementState])[]) =>
  Object.fromEntries(entries.map(([cell, state]) => [cellKey(cell), state]));

/** Fills the table row by row; the bottom-right cell is the length of the answer. */
export function solveLcs(t: LcsTracer): number {
  t.update(cleared);
  const { a, b } = t.model;
  const edge: CellAt[] = [
    ...Array.from({ length: b.length + 1 }, (_, j): CellAt => [0, j]),
    ...Array.from({ length: a.length }, (_, i): CellAt => [i + 1, 0]),
  ];
  for (const cell of edge) t.update((model) => withCell(model, cell, '0'));
  t.count('writes', edge.length);
  t.step({
    line: 'lcs-start',
    caption: { key: 'dp.lcs.start', params: { a, b } },
    annotations: { cells: states(edge.map((cell) => [cell, 'active'])) },
  });

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const here: CellAt = [i, j];
      const x = a[i - 1]!;
      const y = b[j - 1]!;
      t.count('comparisons');
      if (x === y) {
        const diagonal: CellAt = [i - 1, j - 1];
        const diag = numberAt(t.model, diagonal);
        t.update((model) => withCell(model, here, String(diag + 1)));
        t.count('reads');
        t.count('writes');
        t.step({
          line: 'lcs-match',
          caption: { key: 'dp.lcs.match', params: { x, diag, value: diag + 1 } },
          annotations: {
            cells: states([
              [here, 'active'],
              [diagonal, 'visited'],
            ]),
            arrows: [[diagonal, here]],
          },
          vars: { i, j },
        });
        continue;
      }
      const above: CellAt = [i - 1, j];
      const left: CellAt = [i, j - 1];
      const up = numberAt(t.model, above);
      const side = numberAt(t.model, left);
      const value = Math.max(up, side);
      t.update((model) => withCell(model, here, String(value)));
      t.count('reads', 2);
      t.count('writes');
      t.step({
        line: 'lcs-differ',
        caption: { key: 'dp.lcs.differ', params: { x, y, up, left: side, value } },
        annotations: {
          cells: states([
            [here, 'active'],
            [above, 'visited'],
            [left, 'visited'],
          ]),
          arrows: [
            [above, here],
            [left, here],
          ],
        },
        vars: { i, j },
      });
    }
  }

  t.update((model) => ({ ...model, filled: true }));
  const corner: CellAt = [a.length, b.length];
  const value = numberAt(t.model, corner);
  t.step({
    line: 'lcs-answer',
    caption: { key: 'dp.lcs.answer', params: { a, b, value } },
    annotations: { cells: states([[corner, 'found']]) },
  });
  return value;
}

/** Reads a longest common subsequence back from the filled table. */
export function readLcs(t: LcsTracer): string | undefined {
  if (notFilled(t)) return undefined;
  const { a, b } = t.model;
  const path: [CellAt, ElementState][] = [];
  let word = '';
  let [i, j] = [a.length, b.length];
  while (i > 0 && j > 0) {
    const here: CellAt = [i, j];
    const x = a[i - 1]!;
    const y = b[j - 1]!;
    t.count('comparisons');
    if (x === y) {
      word = x + word;
      path.push([here, 'found']);
      t.step({
        line: 'lcs-back-match',
        caption: { key: 'dp.lcs.back.match', params: { x } },
        annotations: {
          cells: states([...path, [here, 'active']]),
          arrows: [[[i - 1, j - 1], here]],
        },
        vars: { i, j },
      });
      [i, j] = [i - 1, j - 1];
      continue;
    }
    const up = numberAt(t.model, [i - 1, j]);
    const side = numberAt(t.model, [i, j - 1]);
    t.count('reads', 2);
    path.push([here, 'visited']);
    const goUp = up >= side;
    t.step({
      line: 'lcs-back-move',
      caption: {
        key: goUp ? 'dp.lcs.back.up' : 'dp.lcs.back.left',
        params: { x, y, up, left: side },
      },
      annotations: {
        cells: states([...path, [here, 'active']]),
        arrows: [[goUp ? [i - 1, j] : [i, j - 1], here]],
      },
      vars: { i, j },
    });
    if (goUp) i--;
    else j--;
  }
  t.step({
    line: 'lcs-word',
    caption:
      word.length === 0
        ? { key: 'dp.lcs.word.none', params: { a, b } }
        : { key: 'dp.lcs.word', params: { word, a, b } },
    annotations: { cells: states(path) },
  });
  return word;
}

export type LcsOperation =
  /** Fills the table, for the current words or for new ones when given. */
  { type: 'solve'; a?: string; b?: string } | { type: 'read' };

export function traceLcs(model: LcsModel, operation: LcsOperation) {
  const start =
    operation.type === 'solve' && operation.a !== undefined && operation.b !== undefined
      ? createLcs(operation.a, operation.b)
      : model;
  return runDp(`dp-lcs.${operation.type}`, start, (t): number | string | undefined => {
    switch (operation.type) {
      case 'solve':
        return solveLcs(t);
      case 'read':
        return readLcs(t);
    }
  });
}
