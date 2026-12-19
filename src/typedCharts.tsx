import type { ChartProps } from './types';
import type { ChartType, DefaultDataPoint } from 'chart.js';
import type { JSX } from 'solid-js';

import { DefaultChart } from './chart';

/**
 * Props of a chart component with a fixed type, such as {@link Line}: {@link ChartProps} without `type`.
 */
export type TypedChartProps<
  TType extends ChartType,
  TData = DefaultDataPoint<TType>,
  TLabel = unknown,
> = Omit<ChartProps<TType, TData, TLabel>, 'type'>;

/** A chart component that always draws a `type` chart, whatever props it gets. */
function typedChart<TType extends ChartType>(type: TType) {
  return <TData = DefaultDataPoint<TType>, TLabel = unknown>(
    props: TypedChartProps<TType, TData, TLabel>,
  ): JSX.Element => <DefaultChart<TType, TData, TLabel> {...props} type={type} />;
}

/** A line chart. */
export const Line = typedChart('line');
/** A bar chart. */
export const Bar = typedChart('bar');
/** A radar chart. */
export const Radar = typedChart('radar');
/** A doughnut chart. */
export const Doughnut = typedChart('doughnut');
/** A polar area chart. */
export const PolarArea = typedChart('polarArea');
/** A bubble chart. */
export const Bubble = typedChart('bubble');
/** A pie chart. */
export const Pie = typedChart('pie');
/** A scatter chart. */
export const Scatter = typedChart('scatter');
