import { layoutRenderer } from '../layout-renderer';
import { layoutGrid } from './layout';

/**
 * A grid of open and blocked cells (docs/patterns.md PT-14), numbered as a search reaches them,
 * with the search's queue or call stack in a row underneath.
 */
export const GridRenderer = layoutRenderer('GridRenderer', layoutGrid);
