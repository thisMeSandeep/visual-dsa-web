import type { SandboxConfig } from '../../schema';

/**
 * Monotonic Stack Play mode (docs/patterns.md PT-5): one tool per traced problem, each on the
 * numbers in the field (typed, a preset, or Random). Presets cover rising, falling and all the
 * same, which give the most and the fewest answers.
 */
export const sandbox = [
  {
    topicId: 'monotonic-stack',
    id: 'next',
    label: 'Next greater',
    structure: 'monotonic-stack',
    operations: [{ id: 'nextGreater', label: 'Find', input: 'values' }],
    presets: [
      {
        id: 'mixed',
        label: 'Mixed',
        input: { values: ['2', '7', '3', '5', '4', '6', '8'] },
        hint: 'Run **Find**: answers appear as their bigger number arrives.',
      },
      {
        id: 'rising',
        label: 'Rising',
        input: { values: ['1', '2', '3', '4', '5'] },
        hint: 'Each number is answered by the very next one, so the stack never holds more than one.',
      },
      {
        id: 'falling',
        label: 'Falling',
        input: { values: ['9', '7', '5', '3', '1'] },
        hint: 'Nothing bigger ever comes: the stack only grows, and every answer is –.',
      },
      {
        id: 'same',
        label: 'All same',
        input: { values: ['4', '4', '4', '4'] },
        hint: 'An equal number isn’t bigger, so nothing pops.',
      },
    ],
    stats: [{ label: 'Size', key: 'size' }],
  },
  {
    topicId: 'monotonic-stack',
    id: 'warmer',
    label: 'Days until warmer',
    structure: 'monotonic-stack',
    operations: [{ id: 'warmer', label: 'Find', input: 'values' }],
    presets: [
      {
        id: 'week',
        label: 'A week',
        input: { values: ['73', '74', '75', '71', '69', '72', '76', '73'] },
        hint: 'Run **Find**: each answer is today’s index minus the waiting day’s.',
      },
      {
        id: 'warming',
        label: 'Warming',
        input: { values: ['60', '62', '65', '70'] },
        hint: 'Every day is followed by a warmer one: all answers are 1, except the last.',
      },
      {
        id: 'cooling',
        label: 'Cooling',
        input: { values: ['80', '75', '70', '65'] },
        hint: 'It only gets colder, so every day waits forever: all 0.',
      },
      {
        id: 'dip',
        label: 'Long dip',
        input: { values: ['70', '65', '60', '62', '64', '75'] },
        hint: 'One warm day at the end answers several days at once.',
      },
    ],
    stats: [{ label: 'Size', key: 'size' }],
  },
  {
    topicId: 'monotonic-stack',
    id: 'rectangle',
    label: 'Largest rectangle',
    structure: 'monotonic-stack',
    operations: [{ id: 'largestRectangle', label: 'Find', input: 'values' }],
    presets: [
      {
        id: 'classic',
        label: 'Classic',
        input: { values: ['2', '1', '5', '6', '2', '3'] },
        hint: 'Run **Find**: the answer is the 5 and 6, width 2, area 10.',
      },
      {
        id: 'rising',
        label: 'Rising',
        input: { values: ['1', '2', '3', '4', '5'] },
        hint: 'Nothing pops until the end, where the height of 0 measures them all.',
      },
      {
        id: 'same',
        label: 'All same',
        input: { values: ['3', '3', '3', '3'] },
        hint: 'Equal bars stay on the stack, and the first one reaches all the way across.',
      },
      {
        id: 'valley',
        label: 'Valley',
        input: { values: ['6', '2', '1', '2', '6'] },
        hint: 'The lowest bar reaches every bar (1 × 5 = 5), but one tall bar alone beats it.',
      },
    ],
    stats: [
      { label: 'Size', key: 'size' },
      { label: 'Best', key: 'best' },
    ],
  },
] satisfies SandboxConfig[];
