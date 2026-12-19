import type { ChartData } from 'chart.js';

import { describe, expect, it } from 'vitest';

import { mergeData } from '../src/datasets';

describe('mergeData', () => {
  it('keeps the dataset whose id matches, with the next values', () => {
    const kept = { label: 'a', data: [1, 2] };
    const current: ChartData = { datasets: [kept] };

    const merged = mergeData(current, { datasets: [{ label: 'a', data: [3, 4] }] }, 'label');

    expect(merged.datasets[0]).toBe(kept);
    expect(kept.data).toEqual([3, 4]);
  });

  it('matches datasets by id, not by position', () => {
    const a = { label: 'a', data: [1] };
    const b = { label: 'b', data: [2] };

    const merged = mergeData(
      { datasets: [a, b] },
      {
        datasets: [
          { label: 'b', data: [20] },
          { label: 'a', data: [10] },
        ],
      },
      'label',
    );

    expect(merged.datasets).toEqual([
      { label: 'b', data: [20] },
      { label: 'a', data: [10] },
    ]);
    expect(merged.datasets[0]).toBe(b);
    expect(merged.datasets[1]).toBe(a);
  });

  it('matches datasets by the given id key', () => {
    const kept = { id: 1, label: 'old', data: [1] };
    const next = { datasets: [{ id: 1, label: 'new', data: [2] }] };

    const merged = mergeData({ datasets: [kept] }, next, 'id');

    expect(merged.datasets[0]).toBe(kept);
    expect(kept.label).toBe('new');
  });

  it('adds datasets with a new id and drops those that are gone', () => {
    const added = { label: 'c', data: [3] };

    const merged = mergeData(
      { datasets: [{ label: 'a', data: [1] }] },
      { datasets: [added] },
      'label',
    );

    expect(merged.datasets).toEqual([added]);
  });

  it('uses each current dataset for one next dataset at most', () => {
    const merged = mergeData(
      { datasets: [{ label: 'a', data: [1] }] },
      {
        datasets: [
          { label: 'a', data: [2] },
          { label: 'a', data: [3] },
        ],
      },
      'label',
    );

    expect(merged.datasets[0]).not.toBe(merged.datasets[1]);
    expect(merged.datasets.map((dataset) => dataset.data)).toEqual([[2], [3]]);
  });

  it('removes the properties a kept dataset no longer has', () => {
    const kept = { label: 'a', data: [1], borderWidth: 3 };

    mergeData({ datasets: [kept] }, { datasets: [{ label: 'a', data: [1] }] }, 'label');

    expect(kept).not.toHaveProperty('borderWidth');
  });

  it('takes every other key from the next data', () => {
    const merged = mergeData(
      { labels: ['x'], xLabels: ['x'], datasets: [] },
      { labels: ['y'], datasets: [] },
      'label',
    );

    expect(merged).toEqual({ labels: ['y'], datasets: [] });
  });
});
