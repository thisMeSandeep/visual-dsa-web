/**
 * Renderer id → component (docs/tech-stack.md §6.1). Typed over every RendererId, so a new id in
 * the engine fails typecheck until it has a component here.
 */
import type { ComponentType } from 'react';

import type { RendererId } from '@/engine/core/renderer';

import { PlaceholderRenderer } from './placeholder';
import { ArrayRenderer } from './array/renderer';
import { QueueRenderer } from './queue/renderer';
import { StackRenderer } from './stack/renderer';
import type { RendererProps } from './types';

export const RENDERERS: Record<RendererId, ComponentType<RendererProps>> = {
  stack: StackRenderer,
  array: ArrayRenderer,
  'linked-list': PlaceholderRenderer,
  queue: QueueRenderer,
  'hash-table': PlaceholderRenderer,
  'growth-chart': PlaceholderRenderer,
  analogy: PlaceholderRenderer,
  tree: PlaceholderRenderer,
  graph: PlaceholderRenderer,
  table: PlaceholderRenderer,
  'call-stack': PlaceholderRenderer,
  forest: PlaceholderRenderer,
  'dp-table': PlaceholderRenderer,
  grid: PlaceholderRenderer,
  buckets: PlaceholderRenderer,
};
