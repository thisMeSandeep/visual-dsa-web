/**
 * Topic line drawings on a 160 × 100 grid: small, precise pictures of each structure for Home's
 * topic cards. Drawn in hairline strokes; `ink` for the structure, `muted` for labels, and one
 * `accent` (the topic's category colour) for the part that tells the topic's story.
 *
 * Coordinates are drawing data, like glyph paths, so this file is exempt from the
 * magic-number lint rule. Keyed by topic id: each topic has its own picture.
 */
import type { ReactElement } from 'react';

export const ART_VIEWBOX = '0 0 160 100';

export type ArtPalette = {
  ink: string;
  muted: string;
  accent: string;
  /** Fill inside cells and nodes, so they read as objects on the art panel. */
  cell: string;
  /** CSS values (`var(--…)`), so the drawing follows the theme and the type tokens. */
  font: string;
  fontSize: string;
};

type Drawing = (p: ArtPalette) => ReactElement;

/** Mono label text. */
const label = (p: ArtPalette, x: number, y: number, text: string, color = p.muted) => (
  <text
    x={x}
    y={y}
    fill={color}
    stroke="none"
    fontFamily={p.font}
    fontSize={p.fontSize}
    textAnchor="middle"
  >
    {text}
  </text>
);

/** A small open arrowhead pointing in the direction from (fromX, fromY) to (x, y). */
const head = (x: number, y: number, fromX: number, fromY: number) => {
  const angle = Math.atan2(y - fromY, x - fromX);
  const size = 4;
  const spread = 0.5;
  const a = { x: x - size * Math.cos(angle - spread), y: y - size * Math.sin(angle - spread) };
  const b = { x: x - size * Math.cos(angle + spread), y: y - size * Math.sin(angle + spread) };
  return `M ${a.x} ${a.y} L ${x} ${y} L ${b.x} ${b.y}`;
};

/* Big O: three growth curves on a pair of axes. --------------------------------------------- */
const bigO: Drawing = (p) => (
  <g>
    <path d="M 22 14 V 84 H 144" stroke={p.ink} />
    <path d={head(22, 12, 22, 20)} stroke={p.ink} />
    <path d={head(146, 84, 138, 84)} stroke={p.ink} />
    <path d="M 24 74 H 136" stroke={p.muted} />
    <path d="M 24 80 L 134 38" stroke={p.ink} />
    <path d="M 24 82 Q 96 80 118 16" stroke={p.accent} />
    {label(p, 144, 76, '1')}
    {label(p, 142, 38, 'n')}
    {label(p, 126, 18, 'n²', p.accent)}
  </g>
);

/* Array: indexed cells, with a jump straight to index 3. ------------------------------------- */
const ARRAY_X = [19, 44, 69, 94, 119];
const array: Drawing = (p) => (
  <g>
    {ARRAY_X.map((x, i) => (
      <g key={x}>
        <rect
          x={x}
          y={42}
          width={22}
          height={22}
          rx={3}
          fill={p.cell}
          stroke={i === 3 ? p.accent : p.ink}
        />
        {label(p, x + 11, 56, ['7', '3', '9', '1', '5'][i] ?? '', i === 3 ? p.accent : p.ink)}
        {label(p, x + 11, 78, String(i), i === 3 ? p.accent : p.muted)}
      </g>
    ))}
    <path d="M 30 38 Q 67 4 104 37" stroke={p.accent} strokeDasharray="3 3" />
    <path d={head(105, 39, 100, 31)} stroke={p.accent} />
    {label(p, 67, 94, 'index')}
  </g>
);

/* Linked list: nodes stepping down the page, each pointing to the next. ---------------------- */
const LIST_NODES = [
  { x: 14, y: 16 },
  { x: 62, y: 40 },
  { x: 110, y: 64 },
];
const linkedList: Drawing = (p) => (
  <g>
    {LIST_NODES.map(({ x, y }, i) => {
      const next = LIST_NODES[i + 1];
      const stroke = i === 0 ? p.accent : p.ink;
      return (
        <g key={x}>
          <rect x={x} y={y} width={36} height={20} rx={3} fill={p.cell} stroke={stroke} />
          <path d={`M ${x + 25} ${y} V ${y + 20}`} stroke={stroke} />
          {next ? (
            <g>
              <circle cx={x + 30.5} cy={y + 10} r={1.4} fill={p.ink} stroke="none" />
              <path
                d={`M ${x + 30.5} ${y + 10} H ${x + 36} Q ${x + 40} ${y + 10} ${x + 40} ${y + 14} V ${next.y + 6} Q ${x + 40} ${next.y + 10} ${x + 44} ${next.y + 10} H ${next.x - 1}`}
                stroke={p.ink}
              />
              <path d={head(next.x - 1, next.y + 10, next.x - 6, next.y + 10)} stroke={p.ink} />
            </g>
          ) : (
            <path d={`M ${x + 27} ${y + 16} L ${x + 34} ${y + 4}`} stroke={p.muted} />
          )}
        </g>
      );
    })}
    {label(p, 32, 48, 'head', p.accent)}
  </g>
);

/* Doubly linked list: three nodes with links both ways. ------------------------------------- */
const DOUBLY_X = [8, 62, 116];
const doublyLinkedList: Drawing = (p) => (
  <g>
    {DOUBLY_X.map((x, i) => {
      const stroke = i === 1 ? p.accent : p.ink;
      const next = DOUBLY_X[i + 1];
      return (
        <g key={x}>
          <rect x={x} y={40} width={36} height={20} rx={3} fill={p.cell} stroke={stroke} />
          <path d={`M ${x + 8} 40 V 60 M ${x + 28} 40 V 60`} stroke={stroke} />
          {next === undefined ? null : (
            <g>
              <path d={`M ${x + 32} 46 H ${next - 1}`} stroke={p.ink} />
              <path d={head(next - 1, 46, next - 6, 46)} stroke={p.ink} />
              <path d={`M ${next + 4} 54 H ${x + 37}`} stroke={p.ink} />
              <path d={head(x + 37, 54, x + 42, 54)} stroke={p.ink} />
            </g>
          )}
        </g>
      );
    })}
    {label(p, 80, 30, 'prev  next', p.accent)}
    {label(p, 80, 80, 'both ways')}
  </g>
);

/* Stack: items in a container, one more being pushed onto the top. --------------------------- */
const STACK_Y = [68, 53, 38];
const stack: Drawing = (p) => (
  <g>
    <path d="M 56 30 V 80 Q 56 86 62 86 H 98 Q 104 86 104 80 V 30" stroke={p.ink} />
    {STACK_Y.map((y) => (
      <rect key={y} x={61} y={y} width={38} height={13} rx={2.5} fill={p.cell} stroke={p.ink} />
    ))}
    <rect x={61} y={10} width={38} height={13} rx={2.5} fill={p.cell} stroke={p.accent} />
    <path d="M 116 12 V 32" stroke={p.accent} />
    <path d={head(116, 34, 116, 28)} stroke={p.accent} />
    <path d="M 124 34 V 14" stroke={p.muted} />
    <path d={head(124, 12, 124, 18)} stroke={p.muted} />
    {label(p, 30, 58, 'LIFO')}
    {label(p, 120, 46, 'top')}
  </g>
);

/* Queue: items in a tube; the front one leaves on the left, a new one joins on the right. ----- */
const QUEUE_X = [44, 66, 88];
const queue: Drawing = (p) => (
  <g>
    <path d="M 38 38 H 116 M 38 62 H 116" stroke={p.ink} />
    {QUEUE_X.map((x) => (
      <rect key={x} x={x} y={41} width={18} height={18} rx={3} fill={p.cell} stroke={p.ink} />
    ))}
    <rect x={10} y={41} width={18} height={18} rx={3} fill={p.cell} stroke={p.accent} />
    <path d="M 36 30 H 12" stroke={p.accent} />
    <path d={head(10, 30, 16, 30)} stroke={p.accent} />
    <rect
      x={128}
      y={41}
      width={18}
      height={18}
      rx={3}
      fill={p.cell}
      stroke={p.muted}
      strokeDasharray="2.5 2.5"
    />
    <path d="M 146 30 H 122" stroke={p.muted} />
    <path d={head(120, 30, 126, 30)} stroke={p.muted} />
    {label(p, 19, 76, 'front', p.accent)}
    {label(p, 137, 76, 'rear')}
    {label(p, 77, 88, 'FIFO')}
  </g>
);

/* Hash table: a bucket column with chained entries and one collision. ------------------------- */
const BUCKET_Y = [16, 34, 52, 70];
const hashTable: Drawing = (p) => (
  <g>
    {BUCKET_Y.map((y, i) => (
      <g key={y}>
        {label(p, 22, y + 10, String(i))}
        <rect x={30} y={y} width={18} height={14} rx={2.5} fill={p.cell} stroke={p.ink} />
      </g>
    ))}
    <path d="M 48 41 H 63" stroke={p.ink} />
    <path d={head(65, 41, 59, 41)} stroke={p.ink} />
    <rect x={66} y={34} width={30} height={14} rx={2.5} fill={p.cell} stroke={p.ink} />
    {label(p, 81, 44, 'Sam', p.ink)}
    <path d="M 96 41 H 109" stroke={p.accent} />
    <path d={head(111, 41, 105, 41)} stroke={p.accent} />
    <rect x={112} y={34} width={30} height={14} rx={2.5} fill={p.cell} stroke={p.accent} />
    {label(p, 127, 44, 'Sid', p.accent)}
    <path d="M 48 77 H 63" stroke={p.ink} />
    <path d={head(65, 77, 59, 77)} stroke={p.ink} />
    <rect x={66} y={70} width={30} height={14} rx={2.5} fill={p.cell} stroke={p.ink} />
    {label(p, 81, 80, 'Ana', p.ink)}
    {label(p, 127, 22, 'collision', p.accent)}
  </g>
);

/* Binary search: a sorted row, the left half faded away, mid checking the middle of the rest. */
const SEARCH_X = [12, 32, 52, 72, 92, 112, 132];
const SEARCH_VALUES = ['3', '8', '12', '17', '23', '31', '42'];
const binarySearch: Drawing = (p) => (
  <g>
    {SEARCH_X.map((x, i) => {
      const ruledOut = i < 4;
      const stroke = ruledOut ? p.muted : i === 5 ? p.accent : p.ink;
      return (
        <g key={x}>
          <rect
            x={x}
            y={40}
            width={16}
            height={18}
            rx={3}
            fill={p.cell}
            stroke={stroke}
            strokeDasharray={ruledOut ? '2.5 2.5' : undefined}
          />
          {label(p, x + 8, 52, SEARCH_VALUES[i] ?? '', stroke)}
        </g>
      );
    })}
    <path d="M 120 18 V 34" stroke={p.accent} />
    <path d={head(120, 36, 120, 30)} stroke={p.accent} />
    {label(p, 120, 14, 'mid', p.accent)}
    <path d="M 100 76 V 64" stroke={p.ink} />
    <path d={head(100, 62, 100, 68)} stroke={p.ink} />
    <path d="M 140 76 V 64" stroke={p.ink} />
    <path d={head(140, 62, 140, 68)} stroke={p.ink} />
    {label(p, 100, 86, 'low')}
    {label(p, 140, 86, 'high')}
    {label(p, 46, 86, 'ruled out')}
  </g>
);

/* Sorts: a row of cells with three values and a story told by the accent. ------------------- */
const SORT_X = [15, 37, 59, 81, 103, 125];
const sortCell = (p: ArtPalette, x: number, value: string, stroke: string, y = 42) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width={18} height={18} rx={3} fill={p.cell} stroke={stroke} />
    {label(p, x + 9, y + 12, value, stroke)}
  </g>
);

/* Bubble sort: two neighbours trading places along arcs; the biggest already at the end. */
const BUBBLE_VALUES = ['2', '5', '6', '3', '1', '8'];
const bubbleSort: Drawing = (p) => (
  <g>
    {SORT_X.map((x, i) =>
      sortCell(p, x, BUBBLE_VALUES[i] ?? '', i === 2 || i === 3 ? p.accent : p.ink),
    )}
    <path d="M 68 38 Q 79 24 90 38" stroke={p.accent} />
    <path d={head(90, 38, 87, 32)} stroke={p.accent} />
    <path d="M 90 64 Q 79 78 68 64" stroke={p.accent} />
    <path d={head(68, 64, 71, 70)} stroke={p.accent} />
    {label(p, 79, 90, 'swap', p.accent)}
    {label(p, 134, 76, 'in place')}
  </g>
);

/* Selection sort: the smallest jumps straight to the front of the unsorted part. */
const SELECTION_VALUES = ['1', '3', '9', '7', '4', '8'];
const selectionSort: Drawing = (p) => (
  <g>
    {SORT_X.map((x, i) =>
      sortCell(p, x, SELECTION_VALUES[i] ?? '', i === 2 || i === 4 ? p.accent : p.ink),
    )}
    <path d="M 112 38 Q 90 12 68 38" stroke={p.accent} />
    <path d={head(68, 38, 71, 32)} stroke={p.accent} />
    {label(p, 112, 76, 'min', p.accent)}
    <path d="M 15 68 H 55" stroke={p.muted} />
    {label(p, 35, 80, 'sorted')}
  </g>
);

/* Insertion sort: the key lifted out above a gap that bigger items shift right into. */
const INSERTION_VALUES = ['2', '4', '', '7', '9', '3'];
const insertionSort: Drawing = (p) => (
  <g>
    {SORT_X.map((x, i) =>
      i === 2 ? (
        <rect
          key={x}
          x={x}
          y={52}
          width={18}
          height={18}
          rx={3}
          fill="none"
          stroke={p.muted}
          strokeDasharray="2.5 2.5"
        />
      ) : (
        sortCell(p, x, INSERTION_VALUES[i] ?? '', p.ink, 52)
      ),
    )}
    {sortCell(p, 59, '5', p.accent, 12)}
    <path d="M 68 34 V 46" stroke={p.accent} />
    <path d={head(68, 48, 68, 42)} stroke={p.accent} />
    {label(p, 92, 24, 'key', p.accent)}
    <path d="M 82 80 H 100" stroke={p.muted} />
    <path d={head(102, 80, 96, 80)} stroke={p.muted} />
    {label(p, 92, 92, 'shift')}
  </g>
);

/* Merge sort: two sorted halves below, merging up into the array smallest first. */
const MERGE_TOP_X = [23, 43, 63, 83, 103, 123];
const MERGE_HALVES = [
  { x: 13, value: '' },
  { x: 33, value: '6' },
  { x: 53, value: '9' },
  { x: 87, value: '' },
  { x: 107, value: '5' },
  { x: 127, value: '8' },
];
const emptySlot = (p: ArtPalette, x: number, y: number) => (
  <rect
    key={`${x}-${y}`}
    x={x}
    y={y}
    width={16}
    height={18}
    rx={3}
    fill="none"
    stroke={p.muted}
    strokeDasharray="2.5 2.5"
  />
);
const mergeSort: Drawing = (p) => (
  <g>
    {MERGE_TOP_X.map((x, i) =>
      i < 2 ? sortCell(p, x, ['3', '4'][i] ?? '', p.ink, 14) : emptySlot(p, x, 14),
    )}
    {MERGE_HALVES.map(({ x, value }) =>
      value === ''
        ? emptySlot(p, x, 62)
        : sortCell(p, x, value, value === '5' ? p.accent : p.ink, 62),
    )}
    <path d="M 115 58 Q 104 40 74 35" stroke={p.accent} />
    <path d={head(72, 34, 78, 37)} stroke={p.accent} />
    {label(p, 41, 94, 'sorted half')}
    {label(p, 115, 94, 'sorted half')}
  </g>
);

/* Quick sort: the pivot in its final place, smaller items left of it and bigger ones right. */
const QUICK_X = [10, 30, 50, 70, 90, 110, 130];
const QUICK_VALUES = ['2', '4', '3', '5', '9', '8', '7'];
const quickSort: Drawing = (p) => (
  <g>
    {QUICK_X.map((x, i) => sortCell(p, x, QUICK_VALUES[i] ?? '', i === 3 ? p.accent : p.ink))}
    <path d="M 78 20 V 34" stroke={p.accent} />
    <path d={head(78, 36, 78, 30)} stroke={p.accent} />
    {label(p, 78, 14, 'pivot', p.accent)}
    <path d="M 10 68 H 66" stroke={p.muted} />
    <path d="M 90 68 H 146" stroke={p.muted} />
    {label(p, 38, 82, '≤ 5')}
    {label(p, 118, 82, '> 5')}
  </g>
);

/* Heap sort: the root swaps to the end of the heap; the sorted part grows at the back. */
const HEAP_SORT_VALUES = ['7', '5', '6', '1', '3', '8', '9'];
const heapSort: Drawing = (p) => (
  <g>
    {QUICK_X.map((x, i) => sortCell(p, x, HEAP_SORT_VALUES[i] ?? '', i >= 5 ? p.accent : p.ink))}
    <path d="M 19 38 Q 59 8 99 38" stroke={p.accent} />
    <path d={head(99, 39, 96, 32)} stroke={p.accent} />
    <path d="M 10 70 H 106" stroke={p.muted} />
    <path d="M 110 70 H 148" stroke={p.accent} />
    {label(p, 58, 84, 'heap')}
    {label(p, 129, 84, 'sorted', p.accent)}
  </g>
);

/* Dynamic programming: a table filling row by row, the newest cell built from above and left. */
const DP_X = [22, 50, 78, 106, 134];
const DP_Y = [12, 42, 72];
const DP_VALUES = [
  ['0', '0', '0', '0', '0'],
  ['0', '1', '1', '1', '1'],
  ['0', '1', '2', '2', ''],
];
const dynamicProgramming: Drawing = (p) => (
  <g>
    {DP_Y.map((y, r) =>
      DP_X.map((x, c) => {
        const value = DP_VALUES[r]?.[c] ?? '';
        if (value === '') return emptySlot(p, x + 1, y);
        return sortCell(p, x, value, r === 2 && c === 3 ? p.accent : p.ink, y);
      }),
    )}
    <path d="M 115 61 V 69" stroke={p.accent} />
    <path d={head(115, 71, 115, 66)} stroke={p.accent} />
    <path d="M 97 81 H 104" stroke={p.accent} />
    <path d={head(106, 81, 101, 81)} stroke={p.accent} />
  </g>
);

/* Two pointers: left and right closing in from both ends of a sorted row. */
const POINTER_VALUES = ['1', '3', '4', '6', '8', '11', '14'];
const twoPointers: Drawing = (p) => (
  <g>
    {QUICK_X.map((x, i) =>
      i === 0 || i === 6
        ? emptySlot(p, x, 42)
        : sortCell(p, x, POINTER_VALUES[i] ?? '', i === 1 || i === 5 ? p.accent : p.ink),
    )}
    {label(p, 38, 14, 'left', p.accent)}
    <path d="M 38 20 V 34" stroke={p.accent} />
    <path d={head(38, 36, 38, 30)} stroke={p.accent} />
    {label(p, 118, 14, 'right', p.accent)}
    <path d="M 118 20 V 34" stroke={p.accent} />
    <path d={head(118, 36, 118, 30)} stroke={p.accent} />
    <path d="M 38 72 H 62" stroke={p.muted} />
    <path d={head(64, 72, 58, 72)} stroke={p.muted} />
    <path d="M 118 72 H 94" stroke={p.muted} />
    <path d={head(92, 72, 98, 72)} stroke={p.muted} />
    {label(p, 78, 88, 'closing in')}
  </g>
);

/* Sliding window: a frame around three neighbours, moving right along the row. */
const WINDOW_X = [6, 25, 44, 63, 82, 101, 120, 139];
const WINDOW_VALUES = ['2', '1', '5', '1', '3', '2', '8', '1'];
const slidingWindow: Drawing = (p) => (
  <g>
    {WINDOW_X.map((x, i) => (
      <g key={x}>
        <rect x={x} y={42} width={15} height={18} rx={3} fill={p.cell} stroke={p.ink} />
        {label(p, x + 7.5, 54, WINDOW_VALUES[i] ?? '', p.ink)}
      </g>
    ))}
    <rect x={59} y={36} width={60} height={30} rx={5} stroke={p.accent} />
    <path d="M 74 24 H 102" stroke={p.accent} />
    <path d={head(104, 24, 98, 24)} stroke={p.accent} />
    {label(p, 89, 80, 'k = 3', p.accent)}
    {label(p, 89, 94, 'sum 6')}
  </g>
);

/* Hash map lookups: an unsorted row, and the map beside it answering "seen 3?" in one step. */
const LOOKUP_X = [8, 28, 48, 68];
const LOOKUP_VALUES = ['8', '3', '11', '6'];
const MAP_ROWS = [
  { y: 22, key: '8', value: '0' },
  { y: 40, key: '3', value: '1' },
  { y: 58, key: '11', value: '2' },
];
const hashMapLookups: Drawing = (p) => (
  <g>
    {LOOKUP_X.map((x, i) => (
      <g key={x}>
        <rect
          x={x}
          y={42}
          width={16}
          height={18}
          rx={3}
          fill={p.cell}
          stroke={i === 3 ? p.accent : p.ink}
        />
        {label(p, x + 8, 54, LOOKUP_VALUES[i] ?? '', i === 3 ? p.accent : p.ink)}
      </g>
    ))}
    {label(p, 76, 76, 'needs 3', p.accent)}
    <path d="M 88 51 H 100" stroke={p.accent} />
    <path d={head(102, 51, 96, 51)} stroke={p.accent} />
    {MAP_ROWS.map((row) => (
      <g key={row.y}>
        <rect
          x={105}
          y={row.y}
          width={40}
          height={16}
          rx={2.5}
          fill={p.cell}
          stroke={row.key === '3' ? p.accent : p.ink}
        />
        <path d={`M 125 ${row.y} V ${row.y + 16}`} stroke={row.key === '3' ? p.accent : p.ink} />
        {label(p, 115, row.y + 11.5, row.key, row.key === '3' ? p.accent : p.ink)}
        {label(p, 135, row.y + 11.5, row.value)}
      </g>
    ))}
    {label(p, 118, 88, 'key → index')}
  </g>
);

/* Prefix sums: the numbers, the prefix row under them (one cell longer), and a range read as one
   subtraction of two cells. */
const PREFIX_X = [16, 38, 60, 82, 104, 126];
const PREFIX_ITEMS = ['3', '1', '4', '2', '5'];
const PREFIX_TOTALS = ['0', '3', '4', '8', '10', '15'];
const prefixSums: Drawing = (p) => (
  <g>
    {PREFIX_ITEMS.map((value, i) => {
      const x = PREFIX_X[i] ?? 0;
      const inRange = i >= 1 && i <= 3;
      return (
        <g key={x}>
          <rect
            x={x}
            y={18}
            width={18}
            height={18}
            rx={3}
            fill={p.cell}
            stroke={inRange ? p.accent : p.ink}
          />
          {label(p, x + 9, 30, value, inRange ? p.accent : p.ink)}
        </g>
      );
    })}
    {PREFIX_TOTALS.map((value, j) => {
      const x = PREFIX_X[j] ?? 0;
      const read = j === 1 || j === 4;
      return (
        <g key={x}>
          <rect
            x={x}
            y={52}
            width={18}
            height={18}
            rx={3}
            fill={p.cell}
            stroke={read ? p.accent : p.ink}
          />
          {label(p, x + 9, 64, value, read ? p.accent : p.muted)}
        </g>
      );
    })}
    {label(p, 80, 88, '10 − 3 = 7', p.accent)}
  </g>
);

/* Monotonic stack: numbers waiting on the stack, getting smaller, and a bigger one arriving that
   pops the two it answers. */
const STACK_X = [20, 44, 68];
const STACK_VALUES = ['9', '6', '4'];
const monotonicStack: Drawing = (p) => (
  <g>
    {label(p, 54, 32, 'stack')}
    {STACK_X.map((x, i) => {
      const popped = i > 0;
      return (
        <g key={x}>
          <rect
            x={x}
            y={40}
            width={20}
            height={20}
            rx={3}
            fill={p.cell}
            stroke={popped ? p.accent : p.ink}
          />
          {label(p, x + 10, 54, STACK_VALUES[i] ?? '', popped ? p.accent : p.ink)}
        </g>
      );
    })}
    <path d="M 120 50 H 96" stroke={p.accent} />
    <path d={head(94, 50, 100, 50)} stroke={p.accent} />
    <rect x={124} y={40} width={20} height={20} rx={3} fill={p.cell} stroke={p.accent} />
    {label(p, 134, 54, '7', p.accent)}
    {label(p, 80, 84, '7 answers 6 and 4', p.accent)}
  </g>
);

/* Fast and slow pointers: a list whose end loops back over the top, with slow and fast chasing
   round it. */
const CHASE_X = [8, 38, 68, 98, 128];
const fastSlowPointers: Drawing = (p) => (
  <g>
    {CHASE_X.map((x, i) => (
      <g key={x}>
        <rect
          x={x}
          y={50}
          width={20}
          height={18}
          rx={3}
          fill={p.cell}
          stroke={i === 2 ? p.accent : p.ink}
        />
        {label(p, x + 10, 63, String(i + 1), i === 2 ? p.accent : p.ink)}
        {i < CHASE_X.length - 1 && (
          <>
            <path d={`M ${x + 20} 59 H ${x + 28}`} stroke={p.ink} />
            <path d={head(x + 30, 59, x + 24, 59)} stroke={p.ink} />
          </>
        )}
      </g>
    ))}
    <path d="M 148 59 H 154 V 34 H 78 V 46" stroke={p.accent} />
    <path d={head(78, 48, 78, 42)} stroke={p.accent} />
    {label(p, 48, 88, 'slow', p.muted)}
    <path d="M 48 80 V 74" stroke={p.muted} />
    <path d={head(48, 72, 48, 78)} stroke={p.muted} />
    {label(p, 108, 88, 'fast', p.accent)}
    <path d="M 108 80 V 74" stroke={p.accent} />
    <path d={head(108, 72, 108, 78)} stroke={p.accent} />
  </g>
);

/* In-place list reversal: part of a list mid-reversal. 2 already points on past the part, to
   5; 3 points back at 2; cur, on 4, is next to flip. */
const REVERSAL_X = [8, 38, 68, 98, 128];
const listReversal: Drawing = (p) => (
  <g>
    {REVERSAL_X.map((x, i) => (
      <g key={x}>
        <rect
          x={x}
          y={50}
          width={20}
          height={18}
          rx={3}
          fill={p.cell}
          stroke={i === 1 || i === 2 ? p.accent : p.ink}
        />
        {label(p, x + 10, 63, String(i + 1), i === 1 || i === 2 ? p.accent : p.ink)}
      </g>
    ))}
    <path d="M 28 59 H 36" stroke={p.ink} />
    <path d={head(38, 59, 32, 59)} stroke={p.ink} />
    <path d="M 68 59 H 60" stroke={p.accent} />
    <path d={head(58, 59, 64, 59)} stroke={p.accent} />
    <path d="M 118 59 H 126" stroke={p.ink} />
    <path d={head(128, 59, 122, 59)} stroke={p.ink} />
    <path d="M 53 50 V 36 H 133 V 46" stroke={p.accent} />
    <path d={head(133, 48, 133, 42)} stroke={p.accent} />
    {label(p, 78, 88, 'prev', p.muted)}
    <path d="M 78 80 V 74" stroke={p.muted} />
    <path d={head(78, 72, 78, 78)} stroke={p.muted} />
    {label(p, 108, 88, 'cur', p.accent)}
    <path d="M 108 80 V 74" stroke={p.accent} />
    <path d={head(108, 72, 108, 78)} stroke={p.accent} />
  </g>
);

/* Modified binary search: a rotated sorted array, mid on its top, the sorted left half picked
   out, and low and high under the ends. */
const ROTATED = ['4', '5', '6', '7', '0', '1', '2'];
const ROTATED_X = (i: number) => 9 + i * 21;
const modifiedBinarySearch: Drawing = (p) => (
  <g>
    {ROTATED.map((value, i) => (
      <g key={value}>
        <rect
          x={ROTATED_X(i)}
          y={42}
          width={18}
          height={18}
          rx={3}
          fill={p.cell}
          stroke={i <= 3 ? p.accent : p.ink}
        />
        {label(p, ROTATED_X(i) + 9, 55, value, i <= 3 ? p.accent : p.ink)}
      </g>
    ))}
    <path d="M 9 66 H 90" stroke={p.accent} />
    {label(p, 81, 26, 'mid', p.accent)}
    <path d="M 81 30 V 36" stroke={p.accent} />
    <path d={head(81, 38, 81, 32)} stroke={p.accent} />
    {label(p, 18, 88, 'low', p.muted)}
    <path d="M 18 80 V 74" stroke={p.muted} />
    <path d={head(18, 72, 18, 78)} stroke={p.muted} />
    {label(p, 144, 88, 'high', p.muted)}
    <path d="M 144 80 V 74" stroke={p.muted} />
    <path d={head(144, 72, 144, 78)} stroke={p.muted} />
  </g>
);

/* Top k elements: a min-heap of three over the numbers it was picked from, the three largest
   picked out in the row and the root, the smallest of them, marked as the one to beat. */
const TOP_K_ROW = ['5', '2', '8', '1', '9', '3'];
const TOP_K_KEPT = new Set(['5', '8', '9']);
const TOP_K_X = (i: number) => 17 + i * 22;
const TOP_K_HEAP = {
  root: { x: 80, y: 16, text: '5', accent: true },
  left: { x: 58, y: 42, text: '9' },
  right: { x: 102, y: 42, text: '8' },
};
const topKElements: Drawing = (p) => (
  <g>
    <path
      d={`${edge(TOP_K_HEAP.root, TOP_K_HEAP.left)} ${edge(TOP_K_HEAP.root, TOP_K_HEAP.right)}`}
      stroke={p.ink}
    />
    {treeNodes(p, Object.values(TOP_K_HEAP))}
    {label(p, 124, 20, 'k = 3')}
    {TOP_K_ROW.map((value, i) => (
      <g key={value}>
        <rect
          x={TOP_K_X(i)}
          y={66}
          width={18}
          height={18}
          rx={3}
          fill={p.cell}
          stroke={TOP_K_KEPT.has(value) ? p.accent : p.ink}
        />
        {label(p, TOP_K_X(i) + 9, 79, value, TOP_K_KEPT.has(value) ? p.accent : p.ink)}
      </g>
    ))}
  </g>
);

/* Recursion: frames piled on the call stack, and the call tree beside them. */
const FRAMES = [
  { y: 66, text: 'fact(3)' },
  { y: 47, text: 'fact(2)' },
  { y: 28, text: 'fact(1)' },
];
const recursion: Drawing = (p) => (
  <g>
    {FRAMES.map(({ y, text }, i) => (
      <g key={y}>
        <rect
          x={14}
          y={y}
          width={62}
          height={15}
          rx={3}
          fill={p.cell}
          stroke={i === 2 ? p.accent : p.ink}
        />
        {label(p, 45, y + 11, text, i === 2 ? p.accent : p.ink)}
      </g>
    ))}
    <path d="M 10 86 H 80" stroke={p.ink} />
    {label(p, 45, 18, 'call stack')}
    <path d="M 122 32 L 106 56 M 128 32 L 144 56" stroke={p.muted} />
    <rect x={113} y={18} width={24} height={14} rx={3} fill={p.cell} stroke={p.ink} />
    {label(p, 125, 28, 'f(3)', p.ink)}
    <rect x={94} y={56} width={24} height={14} rx={3} fill={p.cell} stroke={p.accent} />
    {label(p, 106, 66, 'f(2)', p.accent)}
    <rect x={132} y={56} width={24} height={14} rx={3} fill={p.cell} stroke={p.ink} />
    {label(p, 144, 66, 'f(1)', p.ink)}
    {label(p, 125, 88, 'calls')}
  </g>
);

/* Trees: round nodes joined by edges that stop at the circles. */
type ArtNode = { x: number; y: number; text: string; accent?: boolean };
const NODE_R = 8;

/** An edge between two node centres, trimmed to the circles. */
const edge = (a: ArtNode, b: ArtNode) => {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / length;
  const uy = (b.y - a.y) / length;
  return `M ${a.x + ux * NODE_R} ${a.y + uy * NODE_R} L ${b.x - ux * NODE_R} ${b.y - uy * NODE_R}`;
};

const treeNodes = (p: ArtPalette, nodes: readonly ArtNode[]) =>
  nodes.map((node) => (
    <g key={node.text}>
      <circle
        cx={node.x}
        cy={node.y}
        r={NODE_R}
        fill={p.cell}
        stroke={node.accent ? p.accent : p.ink}
      />
      {label(p, node.x, node.y + 3, node.text, node.accent ? p.accent : p.ink)}
    </g>
  ));

/* Binary tree: a small tree and its pre-order visit order filling a row underneath. */
const BT = {
  a: { x: 80, y: 14, text: 'A', accent: true },
  b: { x: 52, y: 38, text: 'B', accent: true },
  c: { x: 108, y: 38, text: 'C' },
  d: { x: 38, y: 62, text: 'D', accent: true },
  e: { x: 66, y: 62, text: 'E' },
  f: { x: 122, y: 62, text: 'F' },
};
const binaryTree: Drawing = (p) => (
  <g>
    <path d={`${edge(BT.a, BT.b)} ${edge(BT.b, BT.d)}`} stroke={p.accent} />
    <path d={`${edge(BT.a, BT.c)} ${edge(BT.b, BT.e)} ${edge(BT.c, BT.f)}`} stroke={p.ink} />
    {treeNodes(p, Object.values(BT))}
    {label(p, 80, 92, 'A  B  D  …', p.accent)}
  </g>
);

/* Tree DFS patterns: the height each call returned beside its edge, the longest path (it bends at
   B, below the root) picked out, and the sum that finds it. */
const DFS_ART = {
  a: { x: 100, y: 14, text: 'A' },
  b: { x: 80, y: 38, text: 'B', accent: true },
  c: { x: 54, y: 62, text: 'C', accent: true },
  d: { x: 106, y: 62, text: 'D', accent: true },
  e: { x: 38, y: 86, text: 'E', accent: true },
  f: { x: 122, y: 86, text: 'F', accent: true },
};
const treeDfsPatterns: Drawing = (p) => (
  <g>
    <path d={edge(DFS_ART.a, DFS_ART.b)} stroke={p.ink} />
    <path
      d={`${edge(DFS_ART.b, DFS_ART.c)} ${edge(DFS_ART.b, DFS_ART.d)} ${edge(DFS_ART.c, DFS_ART.e)} ${edge(DFS_ART.d, DFS_ART.f)}`}
      stroke={p.accent}
    />
    {treeNodes(p, Object.values(DFS_ART))}
    {label(p, 80, 23, '3')}
    {label(p, 57, 47, '2', p.accent)}
    {label(p, 103, 47, '2', p.accent)}
    {label(p, 36, 73, '1')}
    {label(p, 124, 73, '1')}
    {label(p, 80, 90, '2 + 2 = 4', p.accent)}
  </g>
);

/* Merge intervals: three bars over a number line, the two that overlap joined below it. */
const INTERVAL_X = (time: number) => 16 + time * 16;
const intervalBar = (p: ArtPalette, start: number, end: number, y: number, color = p.ink) => (
  <g key={`${start}-${y}`}>
    <rect
      x={INTERVAL_X(start)}
      y={y}
      width={INTERVAL_X(end) - INTERVAL_X(start)}
      height={13}
      rx={4}
      fill={p.cell}
      stroke={color}
    />
    {label(p, (INTERVAL_X(start) + INTERVAL_X(end)) / 2, y + 9.5, `${start}–${end}`, color)}
  </g>
);
const mergeIntervals: Drawing = (p) => (
  <g>
    <path
      d={`M ${INTERVAL_X(2)} 41 V 60 M ${INTERVAL_X(3)} 41 V 60`}
      stroke={p.accent}
      strokeDasharray="2 3"
    />
    {intervalBar(p, 0, 3, 8)}
    {intervalBar(p, 2, 5, 25)}
    {intervalBar(p, 6, 8, 42)}
    {intervalBar(p, 0, 5, 63, p.accent)}
    {intervalBar(p, 6, 8, 63)}
    <path d="M 16 82 H 144" stroke={p.ink} />
    <path
      d={Array.from({ length: 9 }, (_, i) => `M ${INTERVAL_X(i)} 82 V 85`).join(' ')}
      stroke={p.ink}
    />
    {label(p, 16, 95, '0')}
    {label(p, 80, 95, '4')}
    {label(p, 144, 95, '8')}
  </g>
);

/* Grid traversal: distances spreading from S round two walls, and the shortest path to G. */
const GRID_ART = { size: 18, step: 20, left: 21, top: 11 };
const GRID_ROWS = [
  ['S', '1', '2', '#', '', ''],
  ['1', '#', '3', '4', '5', ''],
  ['2', '3', '4', '#', '6', '#'],
  ['3', '4', '5', '#', '7', 'G'],
];
const GRID_PATH = ['0-0', '0-1', '0-2', '1-2', '1-3', '1-4', '2-4', '3-4', '3-5'];
const gridTraversal: Drawing = (p) => (
  <g>
    {GRID_ROWS.flatMap((row, r) =>
      row.map((text, c) => {
        const x = GRID_ART.left + c * GRID_ART.step;
        const y = GRID_ART.top + r * GRID_ART.step;
        const wall = text === '#';
        const color = GRID_PATH.includes(`${r}-${c}`) ? p.accent : p.ink;
        return (
          <g key={`${r}-${c}`}>
            <rect
              x={x}
              y={y}
              width={GRID_ART.size}
              height={GRID_ART.size}
              rx={3}
              fill={wall ? p.muted : p.cell}
              stroke={wall ? p.muted : color}
            />
            {wall || text === ''
              ? null
              : label(p, x + GRID_ART.size / 2, y + 12, text, color === p.accent ? color : p.muted)}
          </g>
        );
      }),
    )}
  </g>
);

/* Backtracking: the subsets of A, B and C as a tree of choices, with the way to AC in accent. */
const CHOICE_ART = [
  { x: 72, y: 8, text: '{}', accent: true },
  { x: 40, y: 32, text: 'A', accent: true, from: 0 },
  { x: 98, y: 32, text: 'B', from: 0 },
  { x: 134, y: 32, text: 'C', from: 0 },
  { x: 22, y: 56, text: 'AB', from: 1 },
  { x: 58, y: 56, text: 'AC', accent: true, from: 1 },
  { x: 98, y: 56, text: 'BC', from: 2 },
  { x: 22, y: 80, text: 'ABC', from: 4 },
];
const CHOICE_BOX = { width: 26, height: 14 };
const backtracking: Drawing = (p) => (
  <g>
    {CHOICE_ART.map(({ x, y, text, accent, from }) => {
      const parent = from === undefined ? undefined : CHOICE_ART[from];
      const color = accent ? p.accent : p.ink;
      return (
        <g key={text}>
          {parent ? (
            <path d={`M ${parent.x} ${parent.y + CHOICE_BOX.height} L ${x} ${y}`} stroke={color} />
          ) : null}
          <rect
            x={x - CHOICE_BOX.width / 2}
            y={y}
            width={CHOICE_BOX.width}
            height={CHOICE_BOX.height}
            rx={3}
            fill={p.cell}
            stroke={color}
          />
          {label(p, x, y + 10.5, text, color)}
        </g>
      );
    })}
    {label(p, 110, 91, 'path: A, C', p.accent)}
  </g>
);

/* Binary search tree: searching for 7 goes down one path, left when smaller, right when larger. */
const BST_ART = {
  root: { x: 80, y: 14, text: '8', accent: true },
  three: { x: 50, y: 40, text: '3', accent: true },
  ten: { x: 110, y: 40, text: '10' },
  one: { x: 34, y: 66, text: '1' },
  six: { x: 66, y: 66, text: '6', accent: true },
  fourteen: { x: 126, y: 66, text: '14' },
  seven: { x: 82, y: 90, text: '7', accent: true },
};
const binarySearchTree: Drawing = (p) => (
  <g>
    <path
      d={`${edge(BST_ART.root, BST_ART.three)} ${edge(BST_ART.three, BST_ART.six)} ${edge(BST_ART.six, BST_ART.seven)}`}
      stroke={p.accent}
    />
    <path
      d={`${edge(BST_ART.root, BST_ART.ten)} ${edge(BST_ART.three, BST_ART.one)} ${edge(BST_ART.ten, BST_ART.fourteen)}`}
      stroke={p.ink}
    />
    {treeNodes(p, Object.values(BST_ART))}
    {label(p, 30, 18, '7 < 8', p.muted)}
  </g>
);

/* Heap: the smallest on top of the tree, and at index 0 of the array the tree lives in. */
const HEAP_ART = {
  root: { x: 80, y: 14, text: '1', accent: true },
  left: { x: 54, y: 38, text: '3' },
  right: { x: 106, y: 38, text: '2' },
  ll: { x: 40, y: 62, text: '7' },
  lr: { x: 68, y: 62, text: '4' },
};
const HEAP_CELLS = ['1', '3', '2', '7', '4'];
const heap: Drawing = (p) => (
  <g>
    <path
      d={`${edge(HEAP_ART.root, HEAP_ART.left)} ${edge(HEAP_ART.root, HEAP_ART.right)} ${edge(HEAP_ART.left, HEAP_ART.ll)} ${edge(HEAP_ART.left, HEAP_ART.lr)}`}
      stroke={p.ink}
    />
    {treeNodes(p, Object.values(HEAP_ART))}
    {HEAP_CELLS.map((text, i) => (
      <g key={text}>
        <rect
          x={44 + i * 15}
          y={78}
          width={13}
          height={13}
          rx={2}
          fill={p.cell}
          stroke={i === 0 ? p.accent : p.ink}
        />
        {label(p, 50.5 + i * 15, 88, text, i === 0 ? p.accent : p.ink)}
      </g>
    ))}
    {label(p, 132, 88, 'array')}
  </g>
);

/* AVL tree: a line of three nodes (balance −2), and the same three after one left rotation. */
const AVL_LINE = {
  a: { x: 22, y: 18, text: '10' },
  b: { x: 40, y: 46, text: '20' },
  c: { x: 58, y: 74, text: '30' },
};
const AVL_TREE = {
  top: { x: 122, y: 30, text: '20', accent: true },
  left: { x: 102, y: 66, text: '10' },
  right: { x: 142, y: 66, text: '30' },
};
const avlTree: Drawing = (p) => (
  <g>
    <path d={`${edge(AVL_LINE.a, AVL_LINE.b)} ${edge(AVL_LINE.b, AVL_LINE.c)}`} stroke={p.muted} />
    {treeNodes(p, Object.values(AVL_LINE))}
    {label(p, 22, 38, '−2', p.accent)}
    <path d="M 70 46 Q 82 38 94 46" stroke={p.accent} />
    <path d={head(94, 46, 88, 42)} stroke={p.accent} />
    <path
      d={`${edge(AVL_TREE.top, AVL_TREE.left)} ${edge(AVL_TREE.top, AVL_TREE.right)}`}
      stroke={p.ink}
    />
    {treeNodes(p, Object.values(AVL_TREE))}
    {label(p, 122, 92, 'balanced')}
  </g>
);

/* Graph basics: five vertices and their edges; B and the edges to its neighbours stand out. */
const GB = {
  a: { x: 30, y: 32, text: 'A' },
  b: { x: 80, y: 16, text: 'B', accent: true },
  c: { x: 130, y: 32, text: 'C' },
  d: { x: 52, y: 80, text: 'D' },
  e: { x: 108, y: 80, text: 'E' },
};
const graphBasics: Drawing = (p) => (
  <g>
    <path d={`${edge(GB.a, GB.d)} ${edge(GB.c, GB.e)} ${edge(GB.d, GB.e)}`} stroke={p.ink} />
    <path d={`${edge(GB.b, GB.a)} ${edge(GB.b, GB.c)} ${edge(GB.b, GB.d)}`} stroke={p.accent} />
    {treeNodes(p, Object.values(GB))}
  </g>
);

/* BFS and DFS share a ring of six vertices with one diagonal (C–D), as in their lessons. */
const RING = {
  a: { x: 18, y: 50, text: 'A' },
  b: { x: 56, y: 18, text: 'B' },
  c: { x: 56, y: 82, text: 'C' },
  d: { x: 104, y: 18, text: 'D' },
  e: { x: 104, y: 82, text: 'E' },
  f: { x: 142, y: 50, text: 'F' },
};
const accented = (keys: readonly (keyof typeof RING)[]) =>
  Object.entries(RING).map(([key, node]) =>
    keys.includes(key as keyof typeof RING) ? { ...node, accent: true } : node,
  );

/* Minimum spanning tree: the cheapest edges joining every vertex stand out; the rest fade. */
const minimumSpanningTree: Drawing = (p) => (
  <g>
    <path
      d={`${edge(RING.a, RING.b)} ${edge(RING.c, RING.d)} ${edge(RING.c, RING.e)} ${edge(RING.d, RING.f)}`}
      stroke={p.muted}
    />
    <path
      d={`${edge(RING.a, RING.c)} ${edge(RING.b, RING.c)} ${edge(RING.b, RING.d)} ${edge(RING.d, RING.e)} ${edge(RING.e, RING.f)}`}
      stroke={p.accent}
    />
    {treeNodes(p, accented(['a', 'b', 'c', 'd', 'e', 'f']))}
    {label(p, 32, 30, '4')}
    {label(p, 32, 78, '2', p.accent)}
    {label(p, 62, 53, '1', p.accent)}
    {label(p, 80, 14, '5', p.accent)}
    {label(p, 80, 94, '10')}
    {label(p, 110, 53, '2', p.accent)}
    {label(p, 130, 30, '6')}
    {label(p, 130, 78, '3', p.accent)}
  </g>
);

/* BFS: the start and its first level stand out, each vertex marked with its distance. */
const breadthFirstSearch: Drawing = (p) => (
  <g>
    <path
      d={`${edge(RING.b, RING.d)} ${edge(RING.c, RING.d)} ${edge(RING.c, RING.e)} ${edge(RING.d, RING.f)} ${edge(RING.e, RING.f)}`}
      stroke={p.ink}
    />
    <path d={`${edge(RING.a, RING.b)} ${edge(RING.a, RING.c)}`} stroke={p.accent} />
    {treeNodes(p, accented(['a', 'b', 'c']))}
    {label(p, 18, 34, '0', p.accent)}
    {label(p, 72, 22, '1', p.accent)}
    {label(p, 72, 86, '1', p.accent)}
    {label(p, 120, 22, '2')}
    {label(p, 120, 86, '2')}
    {label(p, 142, 34, '3')}
  </g>
);

/* DFS: one long path through every vertex stands out; the edges it skipped stay faint. */
const depthFirstSearch: Drawing = (p) => (
  <g>
    <path d={`${edge(RING.a, RING.c)} ${edge(RING.d, RING.f)}`} stroke={p.muted} />
    <path
      d={`${edge(RING.a, RING.b)} ${edge(RING.b, RING.d)} ${edge(RING.d, RING.c)} ${edge(RING.c, RING.e)} ${edge(RING.e, RING.f)}`}
      stroke={p.accent}
    />
    {treeNodes(p, accented(['a']))}
  </g>
);

/** An edge trimmed to the circles, with an arrowhead where it meets `b`. */
const arrowEdge = (a: ArtNode, b: ArtNode) => {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const tipX = b.x - ((b.x - a.x) / length) * NODE_R;
  const tipY = b.y - ((b.y - a.y) / length) * NODE_R;
  return `${edge(a, b)} ${head(tipX, tipY, a.x, a.y)}`;
};

/* Union-find: two groups pointing up at their leaders, and the second leader joining the first. */
const SETS_ART = {
  a: { x: 52, y: 16, text: 'A', accent: true },
  b: { x: 28, y: 52, text: 'B' },
  c: { x: 60, y: 52, text: 'C' },
  d: { x: 112, y: 30, text: 'D', accent: true },
  e: { x: 112, y: 66, text: 'E' },
} satisfies Record<string, ArtNode>;
const unionFind: Drawing = (p) => (
  <g>
    <path
      d={`${arrowEdge(SETS_ART.b, SETS_ART.a)} ${arrowEdge(SETS_ART.c, SETS_ART.a)} ${arrowEdge(SETS_ART.e, SETS_ART.d)}`}
      stroke={p.ink}
    />
    <path d={arrowEdge(SETS_ART.d, SETS_ART.a)} stroke={p.accent} />
    {treeNodes(p, Object.values(SETS_ART))}
    {label(p, 80, 90, 'D’s parent: A', p.accent)}
  </g>
);

/* Topological sort: courses and their prerequisites; the two that can go first stand out. */
const COURSES = {
  a: { x: 20, y: 24, text: 'A', accent: true },
  b: { x: 20, y: 76, text: 'B', accent: true },
  c: { x: 62, y: 24, text: 'C' },
  d: { x: 62, y: 76, text: 'D' },
  e: { x: 102, y: 50, text: 'E' },
  f: { x: 142, y: 50, text: 'F' },
};
const topologicalSort: Drawing = (p) => (
  <g>
    <path
      d={[
        arrowEdge(COURSES.c, COURSES.e),
        arrowEdge(COURSES.d, COURSES.e),
        arrowEdge(COURSES.e, COURSES.f),
      ].join(' ')}
      stroke={p.ink}
    />
    <path
      d={[
        arrowEdge(COURSES.a, COURSES.c),
        arrowEdge(COURSES.b, COURSES.c),
        arrowEdge(COURSES.b, COURSES.d),
      ].join(' ')}
      stroke={p.accent}
    />
    {treeNodes(p, Object.values(COURSES))}
    {label(p, 20, 96, 'first')}
  </g>
);

/* Dijkstra: weighted roads; the cheapest route from A to F stands out. */
const dijkstra: Drawing = (p) => (
  <g>
    <path
      d={`${edge(RING.a, RING.b)} ${edge(RING.b, RING.c)} ${edge(RING.b, RING.d)} ${edge(RING.d, RING.e)} ${edge(RING.d, RING.f)}`}
      stroke={p.ink}
    />
    <path
      d={`${edge(RING.a, RING.c)} ${edge(RING.c, RING.e)} ${edge(RING.e, RING.f)}`}
      stroke={p.accent}
    />
    {treeNodes(p, accented(['a', 'c', 'e', 'f']))}
    {label(p, 32, 30, '4')}
    {label(p, 32, 78, '1', p.accent)}
    {label(p, 80, 14, '5')}
    {label(p, 80, 94, '9', p.accent)}
    {label(p, 130, 30, '6')}
    {label(p, 130, 78, '3', p.accent)}
  </g>
);

/* Circular linked list: three nodes, the last one's next looping round under the row to the head. */
const CIRCLE_X = [30, 70, 110];
const circularLinkedList: Drawing = (p) => (
  <g>
    {CIRCLE_X.map((x, i) => (
      <g key={x}>
        <rect x={x} y={30} width={22} height={22} rx={3} fill={p.cell} stroke={p.ink} />
        {label(p, x + 11, 45, ['12', '7', '30'][i]!, p.ink)}
        {i < CIRCLE_X.length - 1 ? (
          <>
            <path d={`M ${x + 22} 41 H ${x + 38}`} stroke={p.ink} />
            <path d={head(x + 38, 41, x + 30, 41)} stroke={p.ink} />
          </>
        ) : null}
      </g>
    ))}
    <path d="M 132 41 H 142 V 74 H 18 V 41 H 30" stroke={p.accent} />
    <path d={head(30, 41, 22, 41)} stroke={p.accent} />
    {label(p, 80, 90, 'back to the head', p.accent)}
  </g>
);

/* Deque: a row of slots with items going in and out at both ends. */
const DEQUE_X = [46, 70, 94];
const deque: Drawing = (p) => (
  <g>
    {DEQUE_X.map((x, i) => (
      <g key={x}>
        <rect x={x} y={38} width={20} height={24} rx={3} fill={p.cell} stroke={p.ink} />
        {label(p, x + 10, 54, ['5', '8', '3'][i]!, p.ink)}
      </g>
    ))}
    <path d="M 14 44 H 38" stroke={p.accent} />
    <path d={head(38, 44, 30, 44)} stroke={p.accent} />
    <path d="M 38 56 H 14" stroke={p.ink} />
    <path d={head(14, 56, 22, 56)} stroke={p.ink} />
    <path d="M 146 44 H 122" stroke={p.accent} />
    <path d={head(122, 44, 130, 44)} stroke={p.accent} />
    <path d="M 122 56 H 146" stroke={p.ink} />
    <path d={head(146, 56, 138, 56)} stroke={p.ink} />
    {label(p, 26, 80, 'front')}
    {label(p, 134, 80, 'back')}
  </g>
);

export const DRAWINGS: Readonly<Record<string, Drawing>> = {
  'big-o': bigO,
  array,
  'singly-linked-list': linkedList,
  'doubly-linked-list': doublyLinkedList,
  'circular-linked-list': circularLinkedList,
  stack,
  queue,
  deque,
  'hash-table': hashTable,
  'binary-tree': binaryTree,
  'binary-search-tree': binarySearchTree,
  heap,
  'avl-tree': avlTree,
  'graph-basics': graphBasics,
  'breadth-first-search': breadthFirstSearch,
  'depth-first-search': depthFirstSearch,
  'topological-sort': topologicalSort,
  dijkstra,
  'minimum-spanning-tree': minimumSpanningTree,
  'binary-search': binarySearch,
  'bubble-sort': bubbleSort,
  'selection-sort': selectionSort,
  'insertion-sort': insertionSort,
  'merge-sort': mergeSort,
  'quick-sort': quickSort,
  'heap-sort': heapSort,
  'two-pointers': twoPointers,
  'sliding-window': slidingWindow,
  'hash-map-lookups': hashMapLookups,
  'prefix-sums': prefixSums,
  'monotonic-stack': monotonicStack,
  'fast-slow-pointers': fastSlowPointers,
  'list-reversal': listReversal,
  'modified-binary-search': modifiedBinarySearch,
  'top-k-elements': topKElements,
  'tree-dfs-patterns': treeDfsPatterns,
  'merge-intervals': mergeIntervals,
  'grid-traversal': gridTraversal,
  backtracking,
  'union-find': unionFind,
  'dynamic-programming': dynamicProgramming,
  recursion,
};
