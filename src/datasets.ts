import type { ChartData } from 'chart.js';

/** The value of `key` on `dataset`, which identifies it across updates. */
function idOf(dataset: object, key: string): unknown {
  return (dataset as Record<string, unknown>)[key];
}

/** Makes `target` hold exactly the own properties of `source`, keeping the `target` object. */
function replaceContents(target: object, source: object): void {
  for (const key of Object.keys(target)) {
    if (!Object.hasOwn(source, key)) Reflect.deleteProperty(target, key);
  }
  Object.assign(target, source);
}

/**
 * `next`, with each dataset swapped for the dataset of `current` that has the same `idKey` value, changed in place to
 * hold `next`'s values. Chart.js tracks a dataset by its object, so a kept dataset is animated to its new values
 * instead of being drawn again. A dataset of `current` is kept for one dataset of `next` at most.
 *
 * @param current - The data the chart has. Its kept datasets are changed.
 * @param next - The new data. Not changed.
 * @param idKey - The dataset property that identifies a dataset, such as `label`.
 */
export function mergeData(current: ChartData, next: ChartData, idKey: string): ChartData {
  const unused = new Set(current.datasets);
  const datasets = next.datasets.map((dataset) => {
    const id = idOf(dataset, idKey);
    const kept = current.datasets.find((old) => unused.has(old) && idOf(old, idKey) === id);
    if (!kept) return dataset;

    unused.delete(kept);
    replaceContents(kept, dataset);
    return kept;
  });
  return { ...next, datasets };
}
