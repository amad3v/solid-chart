import type { Chart, ChartData, ChartOptions, ChartType, DefaultDataPoint, Plugin } from 'chart.js';
import type { JSX, JSXElement } from 'solid-js';

/**
 * A ref in the shape Solid's JSX `ref` accepts: a variable to assign the element to, or a callback that receives it,
 * and receives `null` on unmount.
 */
type Ref<T> = T | ((el: T | null) => void) | undefined;

/**
 * Canvas attributes and event handlers passed through to the `<canvas>`, for example `id`, `class`, `role` and
 * `aria-label`. The size, the ref and the children are chart props instead.
 */
export type CanvasProps = Omit<
  JSX.CanvasHTMLAttributes<HTMLCanvasElement>,
  'width' | 'height' | 'ref' | 'children'
>;

/**
 * Props of a chart component: the Chart.js config (`type`, `data`, `options`, `plugins`), the canvas size, refs, and
 * any attribute or event handler of the `<canvas>`.
 *
 * @typeParam TType - The chart type, for example `'line'`.
 * @typeParam TData - The type of a dataset's `data`.
 * @typeParam TLabel - The type of a label.
 */
export interface ChartProps<
  TType extends ChartType = ChartType,
  TData = DefaultDataPoint<TType>,
  TLabel = unknown,
> extends CanvasProps {
  /**
   * Chart.js chart type. Changing it creates a new chart.
   */
  type: TType;
  /**
   * The data for the chart. Chart.js gets a copy, so a plain object or a store is never written to. Every value of a
   * store is tracked.
   * @see https://www.chartjs.org/docs/latest/general/data-structures.html
   * @default { datasets: [] }
   */
  data?: ChartData<TType, TData, TLabel>;
  /**
   * The chart options.
   * @see https://www.chartjs.org/docs/latest/general/options.html
   * @default {}
   */
  options?: ChartOptions<TType>;
  /**
   * Inline plugins for this chart. Changing them creates a new chart.
   * @see https://www.chartjs.org/docs/latest/developers/plugins.html
   * @default []
   */
  plugins?: Plugin<TType>[];
  /**
   * The width of the canvas, in pixels. Left out, Chart.js sizes the canvas: with `responsive` on (its default), the
   * chart takes the container's width and the aspect ratio of the chart type.
   */
  width?: number | undefined;
  /**
   * The height of the canvas, in pixels. Left out, Chart.js sizes the canvas: with `responsive` on (its default), the
   * chart takes the container's width and the aspect ratio of the chart type.
   */
  height?: number | undefined;
  /**
   * Content rendered inside the canvas, shown when the browser cannot draw it.
   */
  fallback?: JSXElement | null;
  /**
   * The canvas element: a variable to assign it to, or a callback that receives it, and receives `null` on unmount.
   */
  ref?: Ref<HTMLCanvasElement>;
  /**
   * Called with the Chart.js instance once it is created, and with `undefined` when it is destroyed: on unmount, and
   * before a new chart is created for a `type` or `plugins` change.
   */
  chartRef?: (chart: Chart<TType, TData, TLabel> | undefined) => void;
  /**
   * The mode passed to `chart.update()` when the data changes.
   * @see https://www.chartjs.org/docs/latest/developers/api.html
   * @default 'none'
   */
  updateMode?: Parameters<Chart['update']>[0];
  /**
   * The dataset property that identifies a dataset across data changes. A dataset whose id is unchanged keeps its
   * Chart.js state, so the change is animated; the others are added or removed.
   * @default 'label'
   */
  datasetIdKey?: string;
}
