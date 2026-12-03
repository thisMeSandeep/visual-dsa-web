import { layoutRenderer } from '../layout-renderer';
import { layoutHashTable } from './layout';

/**
 * Hash-table scenes: the bucket column with chains or probing slots, tombstones, the hash
 * callout, and the old and new tables while it resizes.
 */
export const HashTableRenderer = layoutRenderer('HashTableRenderer', layoutHashTable);
