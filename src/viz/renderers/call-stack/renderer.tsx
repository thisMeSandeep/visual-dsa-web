import { layoutRenderer } from '../layout-renderer';
import { layoutCallStack } from './layout';

/**
 * Recursion scenes: the call stack's frames on their ground line, and Fibonacci's call tree.
 * Backtracking scenes: the tree of choices, with the path under it.
 */
export const CallStackRenderer = layoutRenderer('CallStackRenderer', layoutCallStack);
