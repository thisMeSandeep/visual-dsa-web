import { layoutRenderer } from '../layout-renderer';
import { layoutTree } from './layout';

/**
 * Tree scenes with a tidy layout (F-304): round nodes and pills, edges, pointers, the ghost node,
 * balance factors, and rows beneath (visit order, queue, stack, the heap's array). Pan and zoom
 * for big ones (F-303).
 */
export const TreeRenderer = layoutRenderer('TreeRenderer', layoutTree);
