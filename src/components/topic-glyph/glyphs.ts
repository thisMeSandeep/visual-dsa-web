/**
 * Artwork for the custom topic glyphs (VISUAL-SPEC §5): line drawings on a 24 × 24 grid that
 * show each structure itself. Stroke colour, width and drawn size come from the theme; only the
 * shapes live here, as SVG path data. Rounded boxes have a corner radius of 1.
 */
export const GLYPH_VIEWBOX = '0 0 24 24';

export const GLYPHS = {
  'big-o': ['M3 3v18h18', 'M5 18.5C11 18.5 15.5 15 19 5', 'M5 18.5L20 12.5'],
  array: [
    'M2.5 9h2.5a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-2.5a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M8 9h2.5a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-2.5a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M13.5 9h2.5a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-2.5a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M19 9h2.5a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-2.5a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
  ],
  'linked-list': [
    'M2.5 9.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 9.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M18.5 9.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M6.5 12h3M14.5 12h3',
  ],
  stack: [
    'M6 3.5h12a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M6 10h12a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M6 16.5h12a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
  ],
  queue: [
    'M2 9h3a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M8.5 9h3a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M15 9h3a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M20.5 12h2.5M21.5 10.5l1.5 1.5l-1.5 1.5',
  ],
  'hash-table': [
    'M3 3h4a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M3 9.75h4a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M3 16.5h4a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M8 12h5',
    'M14 9.75h7a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-7a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
  ],
  'binary-search': [
    'M3.5 10h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 10h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M17.5 10h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M12 2.5v5M10 5.5l2 2l2 -2',
    'M2.5 18.5v2h19v-2',
  ],
  'bubble-sort': [
    'M4 9.5h4a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M16 9.5h4a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M6 7.5Q12 2 18 7.5M15.9 7.1L18 7.5L18.3 5.4',
    'M18 16.5Q12 22 6 16.5M8.1 16.9L6 16.5L5.7 18.6',
  ],
  'selection-sort': [
    'M3.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M17.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M19 10Q12 2.5 5 10M4.7 7.9L5 10L7.1 9.6',
    'M2.5 20.5h5',
  ],
  'insertion-sort': [
    'M3.5 14h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M17.5 14h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 3h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M12 9.5v4M10.5 12l1.5 1.5l1.5 -1.5',
  ],
  'merge-sort': [
    'M7 3h10a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M3.5 16h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M15.5 16h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M6 15.5L10 8.5M18 15.5L14 8.5',
  ],
  'quick-sort': [
    'M3.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 10h3a1 1 0 0 1 1 1v7a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1z',
    'M17.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M12 3v4M10.5 5.5l1.5 1.5l1.5 -1.5',
  ],
  'two-pointers': [
    'M3.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M17.5 12h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M5 3.5v5M3.5 7l1.5 1.5l1.5 -1.5',
    'M19 3.5v5M17.5 7l1.5 1.5l1.5 -1.5',
    'M7 21h3M17 21h-3',
  ],
  'sliding-window': [
    'M2 12h2a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M8 12h2a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M14 12h2a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M20 12h2a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M6.5 10h11a1 1 0 0 1 1 1v7a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1z',
    'M9 5.5h6M13.5 4l1.5 1.5l-1.5 1.5',
  ],
  // An item, an arrow, and the two-column map row it lands in.
  'hash-map-lookups': [
    'M3 4.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M5 10.5v4.5h5M8.5 13.5l1.5 1.5l-1.5 1.5',
    'M12 11h9a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-9a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1z',
    'M16.5 11v8M11 15h11',
  ],
  // Three numbers, and the running total climbing in steps beneath them.
  'prefix-sums': [
    'M3.5 3h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 3h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M17.5 3h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M2.5 21h5v-3.5h7v-3.5h7v-2.5',
  ],
  // Bars getting lower, waiting, and a tall one arriving that answers them all.
  'monotonic-stack': [
    'M3 7h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-12a1 1 0 0 1 1 -1z',
    'M8.5 11h2a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1z',
    'M14 15h2a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M19.5 3h2a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-16a1 1 0 0 1 1 -1z',
  ],
  // A list whose last node loops back over the top to the one before it.
  'fast-slow-pointers': [
    'M2.5 13h3a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M10.5 13h3a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M18.5 13h3a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M6.5 16h3M14.5 16h3',
    'M20 13V7H12v6',
  ],
  // A list with arrows over and under it, swapping its ends round.
  'list-reversal': [
    'M2.5 9.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 9.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M18.5 9.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M6.5 12h3M14.5 12h3',
    'M4 9.5V5.5H19',
    'M17.5 4l1.5 1.5l-1.5 1.5',
    'M20 14.5V18.5H5',
    'M6.5 17l-1.5 1.5l1.5 1.5',
  ],
  // Bars that rise, drop and rise again (a rotated sorted array), mid over the tallest.
  'modified-binary-search': [
    'M4 20.5v-7M8 20.5v-9M12 20.5v-11M16 20.5v-3M20 20.5v-5',
    'M12 2.5v3.5',
    'M10.5 4.5l1.5 1.5l1.5 -1.5',
  ],
  // A heap of three over a row of bars of many heights: the best k, kept from many.
  'top-k-elements': [
    'M12 2.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M7 8.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M17 8.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M10.6 6L8.4 8.9M13.4 6L15.6 8.9',
    'M4 21.5v-3M8 21.5v-5M12 21.5v-2M16 21.5v-6M20 21.5v-4',
  ],
  // A small tree with an arrow climbing beside each branch: every subtree sends its answer up.
  'tree-dfs-patterns': [
    'M12 3.5a2.25 2.25 0 1 1 0 4.5a2.25 2.25 0 1 1 0 -4.5z',
    'M6.5 16a2.25 2.25 0 1 1 0 4.5a2.25 2.25 0 1 1 0 -4.5z',
    'M17.5 16a2.25 2.25 0 1 1 0 4.5a2.25 2.25 0 1 1 0 -4.5z',
    'M11.1 7.8L7.4 16.2M12.9 7.8L16.6 16.2',
    'M3 13.5L5.8 7.5M3.6 8.9L5.8 7.5L6.4 10',
    'M21 13.5L18.2 7.5M20.4 8.9L18.2 7.5L17.6 10',
  ],
  // Two overlapping bars over the one they merge into.
  'merge-intervals': [
    'M3.5 3h8a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-8a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z',
    'M9.5 9.5h11a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z',
    'M3.5 17h17a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-17a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z',
  ],
  // A maze of cells with one way through it, from the top left to the bottom right.
  'grid-traversal': [
    'M3.5 2.5h17a1 1 0 0 1 1 1v17a1 1 0 0 1 -1 1h-17a1 1 0 0 1 -1 -1v-17a1 1 0 0 1 1 -1z',
    'M8.8 2.5v12.7M15.2 21.5v-12.7',
    'M5.7 6v12.3h6.3v-12.6h6.3v11.8M16.4 15.8l1.9 1.9l1.9 -1.9',
  ],
  // A tree of choices: one branch explored, then an arrow back up to try the other.
  backtracking: [
    'M10.5 2.5h3a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M3.5 17h3a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M17.5 17h3a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M10.2 7L5 17M13.8 7L19 17',
    'M9 17.5c2.6 -1 3.6 -3.4 3.2 -6.5M10.2 12.8l2 -2l1.8 2.1',
  ],
  recursion: [
    'M3.5 2.5h17a1 1 0 0 1 1 1v17a1 1 0 0 1 -1 1h-17a1 1 0 0 1 -1 -1v-17a1 1 0 0 1 1 -1z',
    'M7.5 6.5h9a1 1 0 0 1 1 1v9a1 1 0 0 1 -1 1h-9a1 1 0 0 1 -1 -1v-9a1 1 0 0 1 1 -1z',
    'M11 10h2a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z',
  ],
  // A root over two children, one of which has two of its own.
  'binary-tree': [
    'M12 3a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M6 10a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M18 10a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M3 17a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M9 17a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M10.6 6.4L7.4 10.6M13.4 6.4L16.6 10.6M5 13.7L3.9 17.1M7 13.7L8.1 17.1',
  ],
  // The same shape with < and > on the branches: smaller left, larger right.
  'binary-search-tree': [
    'M12 2.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M5.5 10.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M18.5 10.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M10.5 6L7 10.9M13.5 6L17 10.9',
    'M7 19l-2.5 -1.5l2.5 -1.5',
    'M17 16l2.5 1.5l-2.5 1.5',
  ],
  // A small tree over the array that holds it.
  heap: [
    'M12 2.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M6.5 9a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M17.5 9a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M10.5 5.9L8 9.6M13.5 5.9L16 9.6',
    'M4 16.5h3.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3.5a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M10.25 16.5h3.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3.5a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M16.5 16.5h3.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3.5a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
  ],
  // The heap's root, curving down to the end of the array, where it stays.
  'heap-sort': [
    'M6 2.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M8.5 4.5C14 4.5 18.25 8 18.25 14',
    'M16.75 12.5l1.5 1.5l1.5 -1.5',
    'M4 16.5h3.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3.5a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M10.25 16.5h3.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3.5a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
    'M16.5 16.5h3.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1 -1 1h-3.5a1 1 0 0 1 -1 -1v-2.5a1 1 0 0 1 1 -1z',
  ],
  // A balanced tree with a rotation arrow over it.
  'avl-tree': [
    'M12 7a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M6 15.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M18 15.5a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M10.7 10.5L7.3 16M13.3 10.5L16.7 16',
    'M5 7.5Q7 2.5 12 2.5Q17 2.5 19 7.5M16.9 6.9L19 7.5L19.6 5.4',
  ],
  // Four vertices joined by edges: a square with one diagonal.
  'graph-basics': [
    'M5 4a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M19 4a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M5 16a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M19 16a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M7 6L17 6 M5 8L5 16 M19 8L19 16 M7 18L17 18 M6.5 7.3L17.5 16.7',
  ],
  // A start vertex with ripples spreading out from it, level by level.
  'breadth-first-search': [
    'M4 10a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M8.2 7.8A6 6 0 0 1 8.2 16.2',
    'M11.8 4.2A11 11 0 0 1 11.8 19.8',
    'M16.3 1.7A16 16 0 0 1 16.3 22.3',
  ],
  // A chain of vertices going deep, and an arrow coming back up: backtracking.
  'depth-first-search': [
    'M5 3a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M11 10a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M17 17a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M6.3 6.5L9.7 10.5 M12.3 13.5L15.7 17.5',
    'M20 16.5Q21 4.5 8.5 4.5M10.6 2.9L8.5 4.5L10.6 6.1',
  ],
  // Three tasks in order: every arrow points forward, one arching over the middle.
  'topological-sort': [
    'M4 13a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M12 13a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M20 13a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M6 15L9.7 15M7.9 16.2L9.7 15L7.9 13.8 M14 15L17.7 15M15.9 16.2L17.7 15L15.9 13.8',
    'M5.5 13.2Q12 3 18.5 13.2M16.2 12.6L18.5 13.2L18.9 10.9',
  ],
  // Three places: the route taken goes round through the top (arrows), not along the bottom.
  dijkstra: [
    'M4 16a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M12 4a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M20 16a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M5.1 16.3L10.7 7.9M10.8 10.1L10.7 7.9L8.7 8.7 M13.1 7.7L18.7 16.1M16.7 15.3L18.7 16.1L18.8 13.9',
    'M6 18L17.7 18',
  ],
  // Four vertices joined by three edges: every vertex reached, no cycle.
  'minimum-spanning-tree': [
    'M5 4a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M19 4a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M5 16a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M19 16a2 2 0 1 1 0 4a2 2 0 1 1 0 -4z',
    'M7 6h10M5 8v8M7 18h10',
  ],
  // Two items pointing up at their leader, and a second leader joining it.
  'union-find': [
    'M9 2.5a2.25 2.25 0 1 1 0 4.5a2.25 2.25 0 1 1 0 -4.5z',
    'M4.5 16.5a2.25 2.25 0 1 1 0 4.5a2.25 2.25 0 1 1 0 -4.5z',
    'M12.5 16.5a2.25 2.25 0 1 1 0 4.5a2.25 2.25 0 1 1 0 -4.5z',
    'M19.5 9a2.25 2.25 0 1 1 0 4.5a2.25 2.25 0 1 1 0 -4.5z',
    'M5.2 16.4L8.1 7.6M6 9.7L8.1 7.6L8.9 10.4',
    'M11.8 16.4L9.8 7.6M17.4 10.1L11.6 6M14.4 6.2L11.6 6L12.9 8.5',
  ],
  // A table's last cell, worked out from the cells above, to the left and up to the left.
  'dynamic-programming': [
    'M4 3h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M16 3h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M4 15h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M16 15h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
    'M18 10v4M16.5 12.5l1.5 1.5l1.5 -1.5',
    'M10 18h4M12.5 16.5l1.5 1.5l-1.5 1.5',
    'M10 10l4 4M14 11.5v2.5h-2.5',
  ],
  // Three linked boxes, the last one's arrow looping back round to the first.
  'circular-linked-list': [
    'M2.5 6.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M10.5 6.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M18.5 6.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M6.5 9h3M14.5 9h3',
    'M20 11.5v6.5h-16v-6.5M2.5 13l1.5 -1.5l1.5 1.5',
  ],
  // A row of boxes, open at both ends: arrows in and out on each side.
  deque: [
    'M8 9.5h2.5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-2.5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M13.5 9.5h2.5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-2.5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    'M1.5 10.5h4M4 9l1.5 1.5l-1.5 1.5',
    'M5.5 13.5h-4M3 12l-1.5 1.5l1.5 1.5',
    'M22.5 10.5h-4M20 9l-1.5 1.5l1.5 1.5',
    'M18.5 13.5h4M21 12l1.5 1.5l-1.5 1.5',
  ],
} as const;

export type GlyphName = keyof typeof GLYPHS;
export const GLYPH_NAMES = Object.keys(GLYPHS) as GlyphName[];
