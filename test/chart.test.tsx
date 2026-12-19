import type { ChartProps } from '../src';
import type { ChartData, ChartOptions, Plugin } from 'chart.js';
import type { MockInstance } from 'vitest';

import { createSignal } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import { render as renderDetached } from 'solid-js/web';

import { render } from '@solidjs/testing-library';
import { Chart, registerables } from 'chart.js';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { Bar, Bubble, DefaultChart, Doughnut, Line, Pie, PolarArea, Radar, Scatter } from '../src';

const WARNING = 'Solid-Chart: Canvas layout is delayed. Still retrying...';
const ERROR = 'Solid-Chart: Initialisation failed. Canvas never connected to DOM.';

/** Fresh chart data, so no test shares objects that Chart.js may have changed. */
const makeData = () => ({
  labels: ['a', 'b'],
  datasets: [{ label: 'x', data: [1, 2] }],
});

/** The canvas rendered in `container`. */
function getCanvas(container: HTMLElement): HTMLCanvasElement {
  const canvas = container.querySelector('canvas');
  if (!canvas) throw new Error('No canvas rendered');
  return canvas;
}

/** The chart bound to the canvas rendered in `container`. */
function getChart(container: HTMLElement): Chart {
  const chart = Chart.getChart(getCanvas(container));
  if (!chart) throw new Error('No chart created');
  return chart;
}

/** The type `chart` was created with. */
function chartType(chart: Chart) {
  return 'type' in chart.config ? chart.config.type : undefined;
}

/** Runs `count` animation frames, one at a time. */
function advanceFrames(count: number) {
  for (let i = 0; i < count; i++) vi.advanceTimersToNextFrame();
}

beforeAll(() => {
  Chart.register(...registerables);
});

describe('DefaultChart', () => {
  it('creates the chart on mount with the given type, data, options and plugins', () => {
    const data = makeData();
    const options: ChartOptions<'bar'> = { animation: false, layout: { padding: 7 } };
    const beforeInit = vi.fn();
    const plugin: Plugin = { id: 'probe', beforeInit };

    const { container } = render(() => (
      <DefaultChart type="bar" data={data} options={options} plugins={[plugin]} />
    ));

    const chart = getChart(container);
    expect(chartType(chart)).toBe('bar');
    expect(chart.data).toMatchObject(data);
    expect(chart.config.options).toMatchObject(options);
    expect(beforeInit).toHaveBeenCalledOnce();
    expect(beforeInit.mock.calls[0]?.[0]).toBe(chart);
  });

  it('leaves the canvas at its default 300 x 150 size when width and height are not given', () => {
    const { container } = render(() => <Line data={makeData()} options={{ responsive: false }} />);

    const chart = getChart(container);
    expect([chart.width, chart.height]).toEqual([300, 150]);
  });

  it('leaves the aspect ratio to Chart.js when width and height are not given', () => {
    const { container } = render(() => (
      <>
        <Line data={makeData()} />
        <Doughnut data={makeData()} />
      </>
    ));
    const [line, doughnut] = Array.from(container.querySelectorAll('canvas'), (canvas) =>
      Chart.getChart(canvas),
    );

    expect(line?.aspectRatio).toBe(2);
    expect(doughnut?.aspectRatio).toBe(1);
  });

  it('sizes the canvas to width and height', () => {
    const { container } = render(() => (
      <Line data={makeData()} options={{ responsive: false }} width={300} height={200} />
    ));

    const canvas = getCanvas(container);
    expect([canvas.width, canvas.height]).toEqual([300, 200]);
    expect([getChart(container).width, getChart(container).height]).toEqual([300, 200]);
  });

  it('replaces the data and calls update("none") when data changes', () => {
    const [data, setData] = createSignal(makeData());
    const { container } = render(() => <Line data={data()} />);
    const chart = getChart(container);
    const update = vi.spyOn(chart, 'update');

    const next = { labels: ['c'], datasets: [{ label: 'y', data: [3] }] };
    setData(next);

    expect(chart.data).toMatchObject(next);
    expect(update).toHaveBeenCalledExactlyOnceWith('none');
  });

  it('keeps each dataset, matched by label, when data changes, so Chart.js animates it', () => {
    const [data, setData] = createSignal(makeData());
    const { container } = render(() => <Line data={data()} />);
    const chart = getChart(container);
    const dataset = chart.data.datasets[0];
    const meta = chart.getDatasetMeta(0);

    setData({ labels: ['a', 'b'], datasets: [{ label: 'x', data: [3, 4] }] });

    expect(chart.data.datasets[0]).toBe(dataset);
    expect(chart.getDatasetMeta(0)).toBe(meta);
    expect(dataset.data).toEqual([3, 4]);
  });

  it('matches datasets by datasetIdKey when data changes', () => {
    const [data, setData] = createSignal({ datasets: [{ id: 1, label: 'x', data: [1] }] });
    const { container } = render(() => <Line data={data()} datasetIdKey="id" />);
    const chart = getChart(container);
    const dataset = chart.data.datasets[0];

    setData({ datasets: [{ id: 1, label: 'renamed', data: [2] }] });

    expect(chart.data.datasets[0]).toBe(dataset);
    expect(dataset.label).toBe('renamed');
  });

  it('updates the chart when a value inside a data store changes', () => {
    const [data, setData] = createStore(makeData());
    const { container } = render(() => <Line data={data} />);
    const update = vi.spyOn(getChart(container), 'update');

    setData('datasets', 0, 'data', 1, 5);

    expect(update).toHaveBeenCalled();
    expect(getChart(container).data.datasets[0]?.data[1]).toBe(5);
  });

  it('does not let Chart.js write to the objects of a data store', () => {
    const [data] = createStore(makeData());
    render(() => <Line data={data} />);

    // Chart.js marks each data array it listens to with a `_chartjs` key.
    expect(Object.hasOwn(unwrap(data).datasets[0]?.data ?? {}, '_chartjs')).toBe(false);
  });

  it('does not let Chart.js add keys to a data store', () => {
    const [data] = createStore<ChartData<'line'>>({ datasets: [{ label: 'x', data: [1, 2] }] });
    render(() => <Line data={data} />);

    expect(Object.hasOwn(unwrap(data), 'labels')).toBe(false);
  });

  it('calls update with updateMode when data changes', () => {
    const [data, setData] = createSignal(makeData());
    const { container } = render(() => <Line data={data()} updateMode="active" />);
    const update = vi.spyOn(getChart(container), 'update');

    setData(makeData());

    expect(update).toHaveBeenCalledExactlyOnceWith('active');
  });

  it('replaces the options and calls update() when options change', () => {
    const [options, setOptions] = createSignal<ChartOptions<'line'>>({});
    const { container } = render(() => <Line data={makeData()} options={options()} />);
    const chart = getChart(container);
    const update = vi.spyOn(chart, 'update');

    setOptions({ scales: { y: { max: 50 } } });

    expect(update).toHaveBeenCalledExactlyOnceWith();
    expect(chart.scales.y.max).toBe(50);
  });

  it('keeps r scale options for polarArea charts on creation', () => {
    const { container } = render(() => (
      <PolarArea data={makeData()} options={{ scales: { r: { max: 10 } } }} />
    ));

    expect(getChart(container).scales.r.max).toBe(10);
  });

  it('keeps r scale options for polarArea charts on options change', () => {
    const [options, setOptions] = createSignal<ChartOptions<'polarArea'>>({});
    const { container } = render(() => <PolarArea data={makeData()} options={options()} />);

    setOptions({ scales: { r: { max: 20 } } });

    expect(getChart(container).scales.r.max).toBe(20);
  });

  it('calls resize when width or height change', () => {
    const [size, setSize] = createSignal({ width: 512, height: 512 });
    const { container } = render(() => (
      <Line data={makeData()} width={size().width} height={size().height} />
    ));
    const resize = vi.spyOn(getChart(container), 'resize');

    setSize({ width: 300, height: 200 });

    expect(resize).toHaveBeenCalledExactlyOnceWith(300, 200);
  });

  it('destroys the chart and creates a new one when the type changes', () => {
    const [type, setType] = createSignal<ChartProps['type']>('line');
    const { container } = render(() => <DefaultChart type={type()} data={makeData()} />);
    const first = getChart(container);
    const destroy = vi.spyOn(first, 'destroy');

    setType('bar');

    expect(destroy).toHaveBeenCalledOnce();
    const second = getChart(container);
    expect(second).not.toBe(first);
    expect(chartType(second)).toBe('bar');
  });

  it('uses the new plugins when the plugins prop changes', () => {
    const second: Plugin = { id: 'second' };
    const [plugins, setPlugins] = createSignal<Plugin[]>([{ id: 'first' }]);
    const { container } = render(() => <Line data={makeData()} plugins={plugins()} />);

    setPlugins([second]);

    expect(getChart(container).config.plugins).toContain(second);
  });

  it('destroys the chart on unmount', () => {
    const { container, unmount } = render(() => <Line data={makeData()} />);
    const canvas = getCanvas(container);
    const destroy = vi.spyOn(getChart(container), 'destroy');

    unmount();

    expect(destroy).toHaveBeenCalledOnce();
    expect(Chart.getChart(canvas)).toBeUndefined();
  });

  it('leaves options it is not given to the Chart.js defaults', () => {
    const { container } = render(() => <Line data={makeData()} />);

    const chart = getChart(container);
    expect(chart.config.options).not.toHaveProperty('responsive');
    expect(chart.options.responsive).toBe(true);
  });

  it('passes other props to the canvas as attributes and handlers', () => {
    const onClick = vi.fn();
    const { container } = render(() => (
      <Line
        data={makeData()}
        aria-label="Sales"
        role="img"
        id="sales"
        class="chart"
        onClick={onClick}
      />
    ));
    const canvas = getCanvas(container);

    expect(canvas.getAttribute('aria-label')).toBe('Sales');
    expect(canvas.getAttribute('role')).toBe('img');
    expect(canvas.id).toBe('sales');
    expect(canvas.className).toBe('chart');
    canvas.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not pass chart props to the canvas', () => {
    const { container } = render(() => (
      <Line
        data={makeData()}
        options={{}}
        plugins={[]}
        updateMode="active"
        chartRef={() => undefined}
        datasetIdKey="label"
      />
    ));

    const names = getCanvas(container).getAttributeNames();
    for (const prop of [
      'type',
      'data',
      'options',
      'plugins',
      'updatemode',
      'chartref',
      'fallback',
    ]) {
      expect(names).not.toContain(prop);
    }
  });

  it('renders fallback inside the canvas', () => {
    const { container } = render(() => <Line data={makeData()} fallback={<p>No chart</p>} />);

    expect(getCanvas(container).querySelector('p')?.textContent).toBe('No chart');
  });

  describe('ref', () => {
    it('assigns the canvas to a variable ref', () => {
      let canvas: HTMLCanvasElement | undefined;
      const { container } = render(() => <Line data={makeData()} ref={canvas} />);

      expect(canvas).toBe(getCanvas(container));
    });

    it('calls a callback ref with the canvas', () => {
      const ref = vi.fn();
      const { container } = render(() => <Line data={makeData()} ref={ref} />);

      expect(ref).toHaveBeenCalledExactlyOnceWith(getCanvas(container));
    });

    it('calls a callback ref with null on unmount', () => {
      const ref = vi.fn();
      const { unmount } = render(() => <Line data={makeData()} ref={ref} />);

      unmount();

      expect(ref).toHaveBeenLastCalledWith(null);
    });
  });

  describe('chartRef', () => {
    it('is called with the chart once it is created', () => {
      const chartRef = vi.fn();
      const { container } = render(() => <Line data={makeData()} chartRef={chartRef} />);

      expect(chartRef).toHaveBeenCalledExactlyOnceWith(getChart(container));
    });

    it('is called with undefined when the chart is destroyed on unmount', () => {
      const chartRef = vi.fn();
      const { unmount } = render(() => <Line data={makeData()} chartRef={chartRef} />);

      unmount();

      expect(chartRef).toHaveBeenCalledTimes(2);
      expect(chartRef).toHaveBeenLastCalledWith(undefined);
    });

    it('is called with undefined, then the new chart, when the chart is re-created', () => {
      const chartRef = vi.fn();
      const [type, setType] = createSignal<ChartProps['type']>('line');
      const { container } = render(() => (
        <DefaultChart type={type()} data={makeData()} chartRef={chartRef} />
      ));
      const first = getChart(container);

      setType('bar');

      expect(chartRef.mock.calls).toEqual([[first], [undefined], [getChart(container)]]);
    });
  });

  describe('when the canvas is not connected on mount', () => {
    let warn: MockInstance<Console['warn']>;
    let error: MockInstance<Console['error']>;

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    /** Renders a line chart into a container that is not in the document. */
    function renderDisconnected() {
      const container = document.createElement('div');
      const dispose = renderDetached(() => <Line data={makeData()} />, container);
      return { container, canvas: getCanvas(container), dispose };
    }

    it('retries on every animation frame and creates the chart once connected', () => {
      const { container, canvas, dispose } = renderDisconnected();
      advanceFrames(5);
      expect(Chart.getChart(canvas)).toBeUndefined();

      document.body.append(container);
      advanceFrames(1);

      expect(chartType(getChart(container))).toBe('line');
      expect(vi.getTimerCount()).toBe(0);
      dispose();
      container.remove();
    });

    it('warns every 120 tries and gives up at 300', () => {
      const { canvas, dispose } = renderDisconnected(); // try 1

      advanceFrames(118); // tries 2-119
      expect(warn).not.toHaveBeenCalled();
      advanceFrames(1); // try 120
      expect(warn).toHaveBeenCalledExactlyOnceWith(WARNING);
      advanceFrames(120); // try 240
      expect(warn).toHaveBeenCalledTimes(2);
      expect(error).not.toHaveBeenCalled();

      advanceFrames(60); // try 300
      expect(error).toHaveBeenCalledExactlyOnceWith(ERROR);
      expect(vi.getTimerCount()).toBe(0);
      expect(warn).toHaveBeenCalledTimes(2);
      expect(Chart.getChart(canvas)).toBeUndefined();
      dispose();
    });

    it('cancels the pending retry on unmount', () => {
      const { canvas, dispose } = renderDisconnected();

      dispose();
      document.body.append(canvas);
      advanceFrames(1);

      expect(vi.getTimerCount()).toBe(0);
      expect(Chart.getChart(canvas)).toBeUndefined();
      canvas.remove();
    });
  });
});

describe('typed components', () => {
  it.each([
    { Component: Line, type: 'line' },
    { Component: Bar, type: 'bar' },
    { Component: Radar, type: 'radar' },
    { Component: Doughnut, type: 'doughnut' },
    { Component: PolarArea, type: 'polarArea' },
    { Component: Bubble, type: 'bubble' },
    { Component: Pie, type: 'pie' },
    { Component: Scatter, type: 'scatter' },
  ])('creates a $type chart, whatever type prop is passed', ({ Component, type }) => {
    // An unregistered type: Chart.js would throw if it reached the chart.
    // @ts-expect-error typed components take no type prop, but an untyped caller can still pass one.
    const { container } = render(() => <Component data={makeData()} type="unknown" />);

    expect(chartType(getChart(container))).toBe(type);
  });
});
