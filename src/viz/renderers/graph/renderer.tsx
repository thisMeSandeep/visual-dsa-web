import { layoutRenderer } from '../layout-renderer';
import { layoutGraph } from './layout';

/**
 * Graph scenes: nodes on a fixed board, directed and weighted edges, detail lines, and rows and
 * tables beside or under the board.
 */
export const GraphRenderer = layoutRenderer('GraphRenderer', layoutGraph);
