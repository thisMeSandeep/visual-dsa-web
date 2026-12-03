import { layoutRenderer } from '../layout-renderer';
import { layoutStack } from './layout';

/** Stack scenes: items in a U-shaped container with a "top" pointer. */
export const StackRenderer = layoutRenderer('StackRenderer', layoutStack);
