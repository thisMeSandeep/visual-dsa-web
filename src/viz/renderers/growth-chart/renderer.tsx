import { layoutRenderer } from '../layout-renderer';
import { layoutGrowthChart } from './layout';

/** Big O scenes: the axes, `curve-*` lines with direct labels, the `n` marker and the run dot. */
export const GrowthChartRenderer = layoutRenderer('GrowthChartRenderer', layoutGrowthChart);
