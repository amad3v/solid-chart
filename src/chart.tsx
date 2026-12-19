import type { LifecycleEffect, LifecycleEvent, LifecycleState } from './lifecycle';
import type { ChartProps } from './types';
import type { ChartItem, ChartType, DefaultDataPoint, Plugin } from 'chart.js';
import type { JSX } from 'solid-js';

import { createEffect, mergeProps, on, onCleanup, onMount, splitProps } from 'solid-js';
import { unwrap } from 'solid-js/store';

import { Chart } from 'chart.js';

import { mergeData } from './datasets';
import { DELAYED_MESSAGE, FAILED_MESSAGE, transition } from './lifecycle';
import { sanitizeOptions } from './options';
import { snapshot } from './snapshot';

/** The props that drive the chart. Every other prop goes to the canvas. */
const CHART_PROPS = [
  'type',
  'data',
  'options',
  'plugins',
  'width',
  'height',
  'fallback',
  'ref',
  'chartRef',
  'updateMode',
  'datasetIdKey',
] as const;

/** The chart component, untyped by chart type: Chart.js's per-type option types cannot be narrowed inside it. */
function ChartCanvas(props: ChartProps): JSX.Element {
  let state: LifecycleState = { status: 'idle' };
  let canvasRef: HTMLCanvasElement | undefined;
  let chart: Chart | undefined;
  let rafId: number | undefined;

  const merged = mergeProps(
    {
      data: { datasets: [] },
      options: {},
      plugins: [] as Plugin[],
      updateMode: 'none' as const,
      datasetIdKey: 'label',
    },
    props,
  );
  const [local, canvasProps] = splitProps(merged, CHART_PROPS);

  /** The chart, only while the lifecycle is `ready`. */
  const readyChart = () => (state.status === 'ready' ? chart : undefined);

  /** Moves the lifecycle on by `event` and runs the effects of the transition, in order. */
  const send = (event: LifecycleEvent) => {
    const next = transition(state, event);
    state = next.state;
    next.effects.forEach(run);
  };

  /** Sends `connected` if the canvas is in the document, `retry` otherwise. */
  const checkCanvas = () => {
    if (!canvasRef) return;
    send(canvasRef.isConnected ? 'connected' : 'retry');
  };

  /** Creates the chart on the canvas from the current props. */
  const createChart = () => {
    if (!canvasRef) return;

    const ctx = canvasRef.getContext('2d') as ChartItem;

    chart = new Chart(ctx, {
      type: local.type,
      data: snapshot(local.data),
      options: sanitizeOptions(local.type, unwrap(local.options)),
      plugins: unwrap(local.plugins),
    });
    local.chartRef?.(chart);
  };

  /** Runs one lifecycle effect. */
  const run = (effect: LifecycleEffect) => {
    switch (effect) {
      case 'checkCanvas':
        checkCanvas();
        break;
      case 'scheduleFrame':
        rafId = requestAnimationFrame(() => {
          rafId = undefined;
          checkCanvas();
        });
        break;
      case 'cancelFrame':
        if (rafId !== undefined) cancelAnimationFrame(rafId);
        rafId = undefined;
        break;
      case 'createChart':
        createChart();
        break;
      case 'destroyChart':
        chart?.destroy();
        chart = undefined;
        local.chartRef?.(undefined);
        break;
      case 'warn':
        // eslint-disable-next-line no-console
        console.warn(DELAYED_MESSAGE);
        break;
      case 'error':
        // eslint-disable-next-line no-console
        console.error(FAILED_MESSAGE);
        break;
      case 'clearRef':
        if (typeof local.ref === 'function') local.ref(null);
        break;
    }
  };

  onMount(() => {
    send('mount');
  });

  // Tracks every nested value of a data store, and hands Chart.js a copy it owns, keeping the datasets it knows.
  createEffect(
    on(
      () => snapshot(local.data),
      (data) => {
        const current = readyChart();
        if (current) {
          current.data = mergeData(current.data, data, local.datasetIdKey);
          current.update(local.updateMode);
        }
      },
      { defer: true },
    ),
  );

  createEffect(
    on(
      () => local.options,
      (newOptions) => {
        const current = readyChart();
        if (current) {
          current.options = sanitizeOptions(local.type, unwrap(newOptions));
          current.update();
        }
      },
      { defer: true },
    ),
  );

  createEffect(
    on(
      [() => local.width, () => local.height],
      () => readyChart()?.resize(local.width, local.height),
      { defer: true },
    ),
  );

  createEffect(
    on(
      () => local.type,
      () => {
        send('typeChange');
      },
      { defer: true },
    ),
  );

  createEffect(
    on(
      () => local.plugins,
      () => {
        send('pluginsChange');
      },
      { defer: true },
    ),
  );

  onCleanup(() => {
    send('dispose');
  });

  return (
    <canvas
      {...canvasProps}
      ref={(el) => {
        canvasRef = el;
        if (typeof local.ref === 'function') local.ref(el);
      }}
      height={local.height}
      width={local.width}
    >
      {local.fallback}
    </canvas>
  );
}

/**
 * A Chart.js chart of any type, drawn on a `<canvas>`. The chart is created once the canvas is in the document, and
 * destroyed on unmount. `data`, `options` and `plugins` are typed by `type`.
 */
// The cast only adds the type parameters: the props of every chart type are handled the same way at runtime.
export const DefaultChart = ChartCanvas as <
  TType extends ChartType = ChartType,
  TData = DefaultDataPoint<TType>,
  TLabel = unknown,
>(
  props: ChartProps<TType, TData, TLabel>,
) => JSX.Element;
