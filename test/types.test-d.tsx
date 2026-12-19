import type { ChartProps, TypedChartProps } from '../src';
import type { Chart, ChartData, ChartOptions, Plugin } from 'chart.js';

import { describe, expectTypeOf, it } from 'vitest';

import { Bar, DefaultChart, Doughnut, Line, Scatter } from '../src';

describe('ChartProps', () => {
  it('types data, options and plugins by the chart type', () => {
    expectTypeOf<ChartProps<'bar'>['data']>().toEqualTypeOf<ChartData<'bar'> | undefined>();
    expectTypeOf<ChartProps<'bar'>['options']>().toEqualTypeOf<ChartOptions<'bar'> | undefined>();
    expectTypeOf<ChartProps<'bar'>['plugins']>().toEqualTypeOf<Plugin<'bar'>[] | undefined>();
  });

  it('types the data points and labels by TData and TLabel', () => {
    expectTypeOf<ChartProps<'line', { x: string; y: number }[], Date>['data']>().toEqualTypeOf<
      ChartData<'line', { x: string; y: number }[], Date> | undefined
    >();
  });

  it('has no index signature', () => {
    expectTypeOf<ChartProps>().not.toHaveProperty('anything');
  });

  it('has no type in typed chart props', () => {
    expectTypeOf<TypedChartProps<'line'>>().not.toHaveProperty('type');
  });
});

describe('DefaultChart', () => {
  it('infers the chart type from type', () => {
    <DefaultChart type="doughnut" options={{ cutout: '50%' }} />;
    // @ts-expect-error `cutout` is a doughnut option, not a line option.
    <DefaultChart type="line" options={{ cutout: '50%' }} />;
  });

  it('rejects unknown props', () => {
    // @ts-expect-error not a chart prop nor a canvas attribute.
    <DefaultChart type="line" notAProp />;
  });
});

describe('typed components', () => {
  it('accept options for their own chart type', () => {
    <Doughnut options={{ cutout: '50%' }} />;
    <Bar options={{ indexAxis: 'y' }} />;
  });

  it('reject options for another chart type', () => {
    // @ts-expect-error `cutout` is a doughnut option.
    <Line options={{ cutout: '50%' }} />;
  });

  it('reject dataset properties of another chart type', () => {
    <Line data={{ datasets: [{ data: [1, 2], tension: 0.4 }] }} />;
    // @ts-expect-error `tension` is a line dataset property.
    <Bar data={{ datasets: [{ data: [1, 2], tension: 0.4 }] }} />;
  });

  it('infer the data point type', () => {
    <Scatter data={{ datasets: [{ data: [{ x: 1, y: 2 }] }] }} />;
    <Line<{ t: string; v: number }[]>
      data={{ datasets: [{ data: [{ t: 'a', v: 1 }] }] }}
      options={{ parsing: { xAxisKey: 't', yAxisKey: 'v' } }}
    />;
  });

  it('reject a type prop', () => {
    // @ts-expect-error the type is fixed by the component.
    <Line type="bar" />;
  });

  it('reject unknown props', () => {
    // @ts-expect-error not a chart prop nor a canvas attribute.
    <Line notAProp />;
  });

  it('accept canvas attributes', () => {
    <Line aria-label="Sales" role="img" id="sales" class="chart" style={{ width: '100%' }} />;
    <Line onClick={(event) => expectTypeOf(event.currentTarget).toExtend<HTMLCanvasElement>()} />;
  });

  it('take numeric width and height only', () => {
    <Line width={300} height={200} />;
    // @ts-expect-error the canvas size is a number of pixels.
    <Line width="300px" />;
  });

  it('pass the typed chart, or undefined, to chartRef', () => {
    <Line chartRef={(chart) => expectTypeOf(chart).toEqualTypeOf<Chart<'line'> | undefined>()} />;
  });

  it('pass the canvas, or null on unmount, to a callback ref', () => {
    <Line ref={(el) => expectTypeOf(el).toEqualTypeOf<HTMLCanvasElement | null>()} />;
  });
});
