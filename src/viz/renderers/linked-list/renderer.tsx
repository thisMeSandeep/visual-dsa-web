import { layoutRenderer } from '../layout-renderer';
import { layoutList } from './layout';

/**
 * Linked-list scenes: nodes joined by next (and prev) arrows, the raised node, `null`, the
 * circular loop, and labelled pointers.
 */
export const LinkedListRenderer = layoutRenderer('LinkedListRenderer', layoutList);
