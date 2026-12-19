import type { Chart, InteractionItem } from 'chart.js';

/** A chart of any type, as far as finding its elements goes. */
type AnyChart = Pick<Chart, 'getElementsAtEventForMode'>;

/**
 * The element under `event`: an empty array, or one item.
 *
 * @param chart - The chart, for example from `chartRef`.
 * @param event - A pointer event on the chart's canvas, for example from `onClick`.
 * @see https://www.chartjs.org/docs/latest/configuration/interactions.html#modes
 */
export const getElementAtEvent = (chart: AnyChart, event: Event): InteractionItem[] =>
  chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, false);

/**
 * The elements at the same index as the element under `event`, one per dataset.
 *
 * @param chart - The chart, for example from `chartRef`.
 * @param event - A pointer event on the chart's canvas, for example from `onClick`.
 * @see https://www.chartjs.org/docs/latest/configuration/interactions.html#modes
 */
export const getElementsAtEvent = (chart: AnyChart, event: Event): InteractionItem[] =>
  chart.getElementsAtEventForMode(event, 'index', { intersect: true }, false);

/**
 * Every element of the dataset under `event`.
 *
 * @param chart - The chart, for example from `chartRef`.
 * @param event - A pointer event on the chart's canvas, for example from `onClick`.
 * @see https://www.chartjs.org/docs/latest/configuration/interactions.html#modes
 */
export const getDatasetAtEvent = (chart: AnyChart, event: Event): InteractionItem[] =>
  chart.getElementsAtEventForMode(event, 'dataset', { intersect: true }, false);
