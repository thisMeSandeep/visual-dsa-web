import { layoutRenderer } from '../layout-renderer';
import { layoutArray } from './layout';

/**
 * Array scenes: indexed slots in a frame, pointers above and below, swap arcs, the held key,
 * the old array while it grows, and merge sort's split levels.
 */
export const ArrayRenderer = layoutRenderer('ArrayRenderer', layoutArray);
