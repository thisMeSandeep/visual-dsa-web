import { layoutRenderer } from '../layout-renderer';
import { layoutDpTable } from './layout';

/**
 * Dynamic programming tables (ALGORITHM-CATALOG §9): cells that fill in order, row and column
 * names, and arrows from the cells each value was worked out from.
 */
export const DpTableRenderer = layoutRenderer('DpTableRenderer', layoutDpTable);
