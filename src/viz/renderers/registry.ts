/**
 * Renderer id → component (docs/tech-stack.md §6.1). Some engine ids (table, forest, grid,
 * buckets) have no renderer yet because no lesson uses them: a scene with one fails inside
 * the canvas's error boundary, and both `lessons-have-renderers.test.ts` and the e2e lesson sweep
 * fail before such a lesson could ship.
 */
import type { ComponentType } from 'react';

import type { RendererId } from '@/engine/core/renderer';

import { AnalogyRenderer } from './analogy/renderer';
import { ArrayRenderer } from './array/renderer';
import { CallStackRenderer } from './call-stack/renderer';
import { DpTableRenderer } from './dp-table/renderer';
import { GraphRenderer } from './graph/renderer';
import { GrowthChartRenderer } from './growth-chart/renderer';
import { GridRenderer } from './grid/renderer';
import { HashTableRenderer } from './hash-table/renderer';
import { LinkedListRenderer } from './linked-list/renderer';
import { QueueRenderer } from './queue/renderer';
import { StackRenderer } from './stack/renderer';
import { TimelineRenderer } from './timeline/renderer';
import { TreeRenderer } from './tree/renderer';
import type { RendererProps } from './types';

export const RENDERERS: Partial<Record<RendererId, ComponentType<RendererProps>>> = {
  stack: StackRenderer,
  array: ArrayRenderer,
  'linked-list': LinkedListRenderer,
  queue: QueueRenderer,
  'hash-table': HashTableRenderer,
  'growth-chart': GrowthChartRenderer,
  analogy: AnalogyRenderer,
  tree: TreeRenderer,
  graph: GraphRenderer,
  'call-stack': CallStackRenderer,
  'dp-table': DpTableRenderer,
  timeline: TimelineRenderer,
  grid: GridRenderer,
};
