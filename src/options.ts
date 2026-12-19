import type { ChartOptions, ChartType } from 'chart.js';

/** Chart types drawn on the radial `r` scale. */
const RADIAL_TYPES: ReadonlySet<ChartType> = new Set(['radar', 'polarArea']);

/**
 * A shallow copy of `options` for Chart.js to own, without `scales.r` unless `type` uses the radial `r` scale.
 *
 * @param type - The chart type the options are for.
 * @param options - The options as given. Not changed.
 */
export function sanitizeOptions(type: ChartType, options: ChartOptions): ChartOptions {
  const copy = { ...options };
  if (!RADIAL_TYPES.has(type) && copy.scales?.r) {
    const { r: _, ...scales } = copy.scales;
    copy.scales = scales;
  }
  return copy;
}
