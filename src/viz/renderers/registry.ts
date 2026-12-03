/**
 * Renderer id → component (docs/tech-stack.md §6.1). Typed over every RendererId, so a new id in
 * the engine fails typecheck until it has a component here.
 */
import type { ComponentType } from 'react';

import type { RendererId } from '@/engine/core/renderer';

import { PlaceholderRenderer } from './placeholder';
import { AnalogyRenderer } from './analogy/renderer';
import { ArrayRenderer } from './array/renderer';
import { CallStackRenderer } from './call-stack/renderer';
import { GraphRenderer } from './graph/renderer';
import { GrowthChartRenderer } from './growth-chart/renderer';
import { HashTableRenderer } from './hash-table/renderer';
import { LinkedListRenderer } from './linked-list/renderer';
import { QueueRenderer } from './queue/renderer';
import { StackRenderer } from './stack/renderer';
import { TreeRenderer } from './tree/renderer';
import type { RendererProps } from './types';

export const RENDERERS: Record<RendererId, ComponentType<RendererProps>> = {
  stack: StackRenderer,
  array: ArrayRenderer,
  'linked-list': LinkedListRenderer,
  queue: QueueRenderer,
  'hash-table': HashTableRenderer,
  'growth-chart': GrowthChartRenderer,
  analogy: AnalogyRenderer,
  tree: TreeRenderer,
  graph: GraphRenderer,
  table: PlaceholderRenderer,
  'call-stack': CallStackRenderer,
  forest: PlaceholderRenderer,
  'dp-table': PlaceholderRenderer,
  grid: PlaceholderRenderer,
  buckets: PlaceholderRenderer,
};
