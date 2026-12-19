import type { Chart } from 'chart.js';

import { render } from '@solidjs/testing-library';
import { Chart as ChartJS, registerables } from 'chart.js';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { Bar, getDatasetAtEvent, getElementAtEvent, getElementsAtEvent } from '../src';

const WIDTH = 400;
const HEIGHT = 300;

beforeAll(() => {
  ChartJS.register(...registerables);
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** A bar chart with two datasets of three bars, drawn at once, with the canvas laid out at its own size. */
function renderBars(): Chart<'bar'> {
  let chart: Chart<'bar'> | undefined;
  render(() => (
    <Bar
      width={WIDTH}
      height={HEIGHT}
      data={{
        labels: ['a', 'b', 'c'],
        datasets: [
          { label: 'x', data: [10, 20, 30] },
          { label: 'y', data: [5, 15, 25] },
        ],
      }}
      options={{ animation: false, responsive: false, devicePixelRatio: 1 }}
      chartRef={(c) => (chart = c)}
    />
  ));
  if (!chart) throw new Error('No chart created');
  // jsdom does no layout: give the canvas the box a browser would.
  vi.spyOn(chart.canvas, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, WIDTH, HEIGHT));
  return chart;
}

/** A click at `x`, `y` in canvas pixels. */
function clickAt(x: number, y: number): MouseEvent {
  return new MouseEvent('click', { clientX: x, clientY: y });
}

/** A click inside bar `index` of dataset `datasetIndex`. */
function clickOnBar(chart: Chart<'bar'>, datasetIndex: number, index: number): MouseEvent {
  const bar = chart.getDatasetMeta(datasetIndex).data.at(index);
  if (!bar) throw new Error('No such bar');
  // A bar's `x` is its centre and its `y` its top edge.
  return clickAt(bar.x, bar.y + 2);
}

/** The `[datasetIndex, index]` of each item. */
const positions = (items: { datasetIndex: number; index: number }[]) =>
  items.map(({ datasetIndex, index }) => [datasetIndex, index]);

describe('getElementAtEvent', () => {
  it('returns the element under the event', () => {
    const chart = renderBars();

    expect(positions(getElementAtEvent(chart, clickOnBar(chart, 1, 2)))).toEqual([[1, 2]]);
  });

  it('returns nothing when no element is under the event', () => {
    const chart = renderBars();

    expect(getElementAtEvent(chart, clickAt(1, 1))).toEqual([]);
  });
});

describe('getElementsAtEvent', () => {
  it('returns the elements at the same index in every dataset', () => {
    const chart = renderBars();

    expect(positions(getElementsAtEvent(chart, clickOnBar(chart, 0, 1)))).toEqual([
      [0, 1],
      [1, 1],
    ]);
  });
});

describe('getDatasetAtEvent', () => {
  it('returns every element of the dataset under the event', () => {
    const chart = renderBars();

    expect(positions(getDatasetAtEvent(chart, clickOnBar(chart, 1, 0)))).toEqual([
      [1, 0],
      [1, 1],
      [1, 2],
    ]);
  });
});
