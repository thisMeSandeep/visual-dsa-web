import { layoutRenderer } from '../layout-renderer';
import { layoutTimeline } from './layout';

/**
 * Intervals as bars over a number line (docs/patterns.md PT-13): one lane each, then the lanes of
 * the result, with a line across them all for a sweep or the end that matters now.
 */
export const TimelineRenderer = layoutRenderer('TimelineRenderer', layoutTimeline);
