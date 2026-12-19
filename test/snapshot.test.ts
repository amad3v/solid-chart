import { createComputed, createRoot } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';

import { describe, expect, it } from 'vitest';

import { snapshot } from '../src/snapshot';

interface Point {
  x: number;
  y: number;
}

interface Data {
  labels: string[];
  datasets: { label: string; data: Point[] }[];
}

const makeData = (): Data => ({
  labels: ['a', 'b'],
  datasets: [
    {
      label: 'x',
      data: [
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ],
    },
  ],
});

/** Counts how often a computation that calls `snapshot(value())` runs. Dispose the root when done. */
function countRuns(value: () => unknown) {
  let runs = 0;
  const dispose = createRoot((dispose) => {
    createComputed(() => {
      snapshot(value());
      runs++;
    });
    return dispose;
  });
  return { runs: () => runs, dispose };
}

describe('snapshot', () => {
  it('returns a deep copy of plain objects and arrays', () => {
    const data = makeData();

    const copy = snapshot(data);

    expect(copy).toEqual(data);
    expect(copy).not.toBe(data);
    expect(copy.labels).not.toBe(data.labels);
    expect(copy.datasets[0]).not.toBe(data.datasets[0]);
    expect(copy.datasets[0]?.data).not.toBe(data.datasets[0]?.data);
    expect(copy.datasets[0]?.data[0]).not.toBe(data.datasets[0]?.data[0]);
  });

  it('returns plain objects and arrays, not store proxies', () => {
    const [data] = createStore(makeData());

    const copy = snapshot(data);

    expect(copy).toEqual(makeData());
    expect(unwrap(copy)).toBe(copy);
    expect(unwrap(copy.datasets)).toBe(copy.datasets);
  });

  it('keeps other values as they are', () => {
    const date = new Date(0);
    const color = () => 'red';
    const values = new Float64Array([1, 2]);

    const copy = snapshot({ date, color, values, n: 1, s: 'a', none: null });

    expect(copy).toEqual({ date, color, values, n: 1, s: 'a', none: null });
    expect(copy.date).toBe(date);
    expect(copy.color).toBe(color);
    expect(copy.values).toBe(values);
  });

  it('re-runs the computation when a nested value of a store changes', () => {
    const [data, setData] = createStore(makeData());
    const { runs, dispose } = countRuns(() => data);

    setData('datasets', 0, 'data', 1, 'y', 5);
    setData('labels', 0, 'z');

    expect(runs()).toBe(3);
    dispose();
  });

  it('re-runs the computation when an item is added to a nested array of a store', () => {
    const [data, setData] = createStore(makeData());
    const { runs, dispose } = countRuns(() => data);

    setData('datasets', (datasets) => [...datasets, { label: 'y', data: [] }]);
    setData('datasets', 1, 'data', 0, { x: 3, y: 3 });

    expect(runs()).toBe(3);
    dispose();
  });

  it('copies a cycle as a cycle', () => {
    const cyclic: Record<string, unknown> = { a: 1 };
    cyclic.self = cyclic;

    const copy = snapshot(cyclic);

    expect(copy).not.toBe(cyclic);
    expect(copy.self).toBe(copy);
  });
});
