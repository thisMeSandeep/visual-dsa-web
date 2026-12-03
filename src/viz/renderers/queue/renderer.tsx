import { layoutRenderer } from '../layout-renderer';
import { layoutQueue } from './layout';

/** Queue and deque scenes: a row of slots with front and rear pointers and the wrap-around arc. */
export const QueueRenderer = layoutRenderer('QueueRenderer', layoutQueue);
