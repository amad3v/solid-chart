# solid-chart

`@amad3v/solid-chart`

---

A lightweight, reactive [SolidJS](https://www.solidjs.com/) wrapper for [Chart.js 4.5+](https://www.chartjs.org/).

This library provides a thin layer over **Chart.js** that keeps chart instances in sync with Solid's fine-grained
reactivity.

---

> 💡 **Important**: This project is based on the original work by
> [s0ftik3/solid-chartjs](https://github.com/s0ftik3/solid-chartjs). It has since been rewritten: charts are created only
> once their canvas is in the document, stores are tracked deeply, and the props are typed by chart type. It supports
> Chart.js 4.5.1 and later 4.x releases.

---

> ⚠️ **Warning**: This library has unit and type tests, but it is **not yet proven** in production environments.
> Please use it with caution and report any issues.

---

## Features

- **Typed components**: `Line`, `Bar`, `Radar`, `Doughnut`, `PolarArea`, `Bubble`, `Pie` and `Scatter`, plus a
  generic `DefaultChart`. `data`, `options` and `plugins` are typed by the chart type, so `<Line>` rejects bar options.
- **Store support**: pass a Solid store as `data`, and any change to it, however deeply nested, updates the chart.
  Chart.js gets its own copy, so your data is never written to.
- **Kept datasets**: on a data change, datasets are matched by `label` (or `datasetIdKey`) and keep their Chart.js
  state, so changes can be animated instead of redrawn.
- **Canvas attributes**: `id`, `class`, `role`, `aria-label`, `onClick` and every other canvas attribute or handler
  are passed to the `<canvas>`.
- **Instance access**: `chartRef` gives you the Chart.js instance, and event helpers find the elements under a click.
- **Registration utilities**: helpers to register only the Chart.js parts you use, keeping your bundle small.
- **ESM-first**: an ES module build with bundled type declarations, plus the TypeScript source under the `solid` export
  condition for bundlers that compile Solid packages themselves (such as Vite with `vite-plugin-solid`).
- **No runtime dependencies**: only `chart.js` and `solid-js` as peer dependencies.

## Installation

```bash
pnpm add @amad3v/solid-chart chart.js
# or
npm install @amad3v/solid-chart chart.js
```

Requirements: `chart.js` 4.5.1 or later (4.x), and `solid-js` 1.9.10 or later (Solid 1; Solid 2 is not supported).

## Setup (Registration)

To keep the bundle lean, this library does not register Chart.js components globally by default. Register exactly
what you need once, in your entry point (e.g., `index.tsx`):

```tsx
import { registerBar, registerCoreExtra, registerLine } from '@amad3v/solid-chart';

// Registers Tooltip, Legend, Colors, Title, and SubTitle
registerCoreExtra();

// Registers specific chart requirements
registerLine();
registerBar();
```

For third-party plugins or anything the helpers do not cover, use `registerComponent`:

```tsx
import { registerComponent } from '@amad3v/solid-chart';
import annotationPlugin from 'chartjs-plugin-annotation';

registerComponent(annotationPlugin);
```

Every helper is listed in [Registration utilities](#registration-utilities).

## Usage

Use one of the typed components, or `DefaultChart` with a `type`:

```tsx
import { DefaultChart, Line } from '@amad3v/solid-chart';

const data = {
  labels: ['January', 'February', 'March', 'April'],
  datasets: [
    {
      label: 'Sales',
      data: [12, 19, 3, 5],
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
      borderColor: 'rgba(75, 192, 192, 1)',
      borderWidth: 2,
      tension: 0.4, // Smooth lines
    },
  ],
};

const App = () => (
  <>
    <div style={{ width: '600px', height: '400px' }}>
      <Line data={data} options={{ maintainAspectRatio: false }} />
    </div>
    <DefaultChart type="bar" data={data} />
  </>
);
```

### Updating from a store

Pass a store as `data`. Every value in it is tracked, so updating one point is enough to update the chart:

```tsx
import { createStore } from 'solid-js/store';

import { Line } from '@amad3v/solid-chart';

const App = () => {
  const [data, setData] = createStore({
    labels: ['January', 'February', 'March', 'April'],
    datasets: [{ label: 'Sales', data: [12, 19, 3, 5] }],
  });

  const addMonth = () => {
    setData('labels', (labels) => [...labels, 'May']);
    setData('datasets', 0, 'data', (values) => [...values, 8]);
  };

  return (
    <>
      <Line data={data} updateMode="default" />
      <button onClick={() => setData('datasets', 0, 'data', 1, 25)}>Change February</button>
      <button onClick={addMonth}>Add May</button>
    </>
  );
};
```

Datasets with the same `label` (or the property named by `datasetIdKey`) before and after a change keep their Chart.js
state. `updateMode` defaults to `'none'`, which applies changes without animation; pass `updateMode="default"`, as
above, to animate them.

Replacing `data` with a new object works too. `options` updates the chart when the object is replaced, and a change of
`type` or `plugins` creates a new chart.

### Accessibility

A canvas is opaque to screen readers. Chart.js recommends giving it `role="img"` and an `aria-label`, and fallback
content for browsers that cannot draw it:

```tsx
import { Bar } from '@amad3v/solid-chart';

const data = {
  labels: ['Q1', 'Q2', 'Q3', 'Q4'],
  datasets: [{ label: 'Revenue', data: [120, 150, 90, 180] }],
};

const Revenue = () => (
  <Bar
    data={data}
    role="img"
    aria-label="Revenue per quarter: highest in Q4, lowest in Q3"
    fallback={<p>Revenue per quarter: Q1 120, Q2 150, Q3 90, Q4 180.</p>}
  />
);
```

### Chart instance and events

`chartRef` is called with the Chart.js instance once it is created, and with `undefined` when it is destroyed. Combine
it with `onClick` and an event helper to find what was clicked:

```tsx
import type { Chart } from 'chart.js';

import { Bar, getElementAtEvent } from '@amad3v/solid-chart';

const data = {
  labels: ['Red', 'Blue', 'Yellow'],
  datasets: [{ label: 'Votes', data: [12, 19, 3] }],
};

const Votes = () => {
  let chart: Chart<'bar'> | undefined;

  return (
    <Bar
      data={data}
      chartRef={(instance) => (chart = instance)}
      onClick={(event) => {
        if (!chart) return;
        const [item] = getElementAtEvent(chart, event);
        if (item) console.log(data.labels[item.index], data.datasets[item.datasetIndex]?.data[item.index]);
      }}
    />
  );
};
```

`ref` is the `<canvas>` element, as with any Solid element.

### Time scales

`registerTime` registers the time and time series scales, but Chart.js also needs a date adapter for them. Install one,
such as [chartjs-adapter-date-fns](https://github.com/chartjs/chartjs-adapter-date-fns), and import it once:

```bash
pnpm add chartjs-adapter-date-fns date-fns
```

```tsx
import 'chartjs-adapter-date-fns';

import { registerLine, registerTime } from '@amad3v/solid-chart';

registerLine();
registerTime();
```

### Sizing

By default, Chart.js sizes the chart. With its `responsive` option on (the default), the chart takes the width of its
container, and its height from the aspect ratio of the chart type: 2 (twice as wide as tall) for line, bar, bubble and
scatter charts, 1 for doughnut, pie, polar area and radar charts. Set `options.aspectRatio` to change it, or give the
container a size and set `options.maintainAspectRatio` to `false` to fill it, as in the first example.

`width` and `height` set the size of the canvas, in pixels. With `responsive` off, that is the size the chart is
drawn at. With it on, they only set the aspect ratio of line, bar, bubble and scatter charts; the other types use
`options.aspectRatio` (1 unless you set it), so `width` and `height` do not change them.

### Lifecycle

The chart is created once the `<canvas>` is in the document, and destroyed on unmount. If the canvas is not in the
document yet (for example inside a tree that is rendered before it is inserted), the component checks again on every
animation frame. It logs a warning about every 2 seconds while it waits, and gives up with an error after about 5
seconds.

## API

### Components

`DefaultChart` draws any chart type and needs a `type` prop; its other props are typed by that type.

`Line`, `Bar`, `Radar`, `Doughnut`, `PolarArea`, `Bubble`, `Pie` and `Scatter` have a fixed type and take every other
prop. They are generic over the data point and label types, for data that is not the default for the chart type:

```tsx
import { Line } from '@amad3v/solid-chart';

interface Sale {
  month: string;
  total: number;
}

const sales: Sale[] = [
  { month: 'Jan', total: 12 },
  { month: 'Feb', total: 19 },
];

const Sales = () => (
  <Line<Sale[]>
    data={{ datasets: [{ label: 'Sales', data: sales }] }}
    options={{ parsing: { xAxisKey: 'month', yAxisKey: 'total' } }}
  />
);
```

The types `ChartProps`, `TypedChartProps` (`ChartProps` without `type`) and `CanvasProps` are exported too.

### Props

| Prop           | Type                                                             | Default            | Description                                                                                                      |
| -------------- | ---------------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `type`         | `ChartType`                                                      | required           | The chart type, `DefaultChart` only. Changing it creates a new chart.                                            |
| `data`         | `ChartData`                                                      | `{ datasets: [] }` | The chart data: a plain object or a store. Every value of a store is tracked. Chart.js gets a copy.              |
| `options`      | `ChartOptions`                                                   | `{}`               | The chart options. Replacing the object updates the chart.                                                       |
| `plugins`      | `Plugin[]`                                                       | `[]`               | Inline plugins for this chart. Changing them creates a new chart.                                                |
| `width`        | `number`                                                         |                    | The canvas width, in pixels.                                                                                     |
| `height`       | `number`                                                         |                    | The canvas height, in pixels.                                                                                    |
| `fallback`     | `JSX.Element`                                                    |                    | Content inside the `<canvas>`, shown when the browser cannot draw it.                                            |
| `ref`          | `HTMLCanvasElement` or `(el: HTMLCanvasElement \| null) => void` |                    | The canvas element. A callback gets `null` on unmount.                                                           |
| `chartRef`     | `(chart: Chart \| undefined) => void`                            |                    | Called with the Chart.js instance once created, and with `undefined` when it is destroyed.                       |
| `updateMode`   | `UpdateMode`                                                     | `'none'`           | The mode passed to `chart.update()` on a data change. `'none'` skips the animation.                              |
| `datasetIdKey` | `string`                                                         | `'label'`          | The dataset property that identifies a dataset across data changes.                                              |
| (others)       | canvas attributes                                                |                    | `id`, `class`, `style`, `role`, `aria-label`, `onClick` and any other attribute or handler go to the `<canvas>`. |

`ChartData`, `ChartOptions`, `Plugin` and `Chart` are typed by the chart type. See the Chart.js docs for
[data](https://www.chartjs.org/docs/latest/general/data-structures.html),
[options](https://www.chartjs.org/docs/latest/general/options.html),
[plugins](https://www.chartjs.org/docs/latest/developers/plugins.html) and
[update modes](https://www.chartjs.org/docs/latest/developers/api.html).

### Registration utilities

| Function              | Registers                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `registerComponent`   | The components given: `Chart.register(...args)`.                                                 |
| `registerCore`        | The Tooltip and Legend plugins.                                                                  |
| `registerCoreExtra`   | The Title, Tooltip, Legend, Colors and SubTitle plugins.                                         |
| `registerLine`        | What line charts need.                                                                           |
| `registerBar`         | What bar charts need.                                                                            |
| `registerRadar`       | What radar charts need.                                                                          |
| `registerDoughnut`    | What doughnut charts need.                                                                       |
| `registerPie`         | What pie charts need.                                                                            |
| `registerPolarArea`   | What polar area charts need.                                                                     |
| `registerBubble`      | What bubble charts need.                                                                         |
| `registerScatter`     | What scatter charts need.                                                                        |
| `registerFiller`      | The Filler plugin, for area charts and any dataset with `fill`.                                  |
| `registerDecimation`  | The Decimation plugin, which thins out large line datasets.                                      |
| `registerLogarithmic` | The logarithmic scale.                                                                           |
| `registerTime`        | The time and time series scales. They also need a date adapter: see [Time scales](#time-scales). |
| `registerAll`         | Everything Chart.js ships. Simple, but it gives up tree-shaking.                                 |

### Event helpers

Each takes the chart (from `chartRef`) and a pointer event on its canvas (for example from `onClick`), and returns the
matching elements as `{ datasetIndex, index, element }` items.

| Function             | Returns                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `getElementAtEvent`  | The element under the pointer: an empty array, or one item.      |
| `getElementsAtEvent` | The elements at the same index as the element under the pointer. |
| `getDatasetAtEvent`  | Every element of the dataset under the pointer.                  |

## Upgrading from 1.x

2.0.0 changes the types and a few behaviours. The [CHANGELOG](./CHANGELOG.md) lists every change; the ones most
likely to need an edit are:

- Props are typed by the chart type, and unknown props are type errors: remove props the chart does not use, and
  options or dataset properties of other chart types.
- `DefaultChart` needs a `type`; there is no `'line'` default. The typed components do not take `type`.
- Chart.js no longer writes into your `data`. To read what Chart.js computed (such as colours added by the Colors
  plugin), use the chart instance from `chartRef`.
- A callback `ref` gets `null` on unmount.
- `width` and `height` no longer default to 512. That default made line, bar, bubble and scatter charts square; they
  now get Chart.js's 2:1 aspect ratio. Pass `width={512} height={512}` or `options={{ aspectRatio: 1 }}` to keep them
  square. Doughnut, pie, polar area and radar charts are unchanged.

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any improvements, bug fixes, or new
features. Before submitting, run these and make sure they pass:

```bash
pnpm check       # formatting, lint and type check
pnpm test        # unit tests
pnpm test:types  # unit tests and type tests
pnpm build       # the package, checked with publint and attw
```

`pnpm fix` applies lint fixes and formatting. The `example/` folder is a small Vite app that uses the library from
source: run `pnpm install` and `pnpm dev` in it to try a change.

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## Acknowledgements

This library is a modernised and refactored version of [solid-chartjs](https://github.com/s0ftik3/solid-chartjs),
tailored to support modern SolidJS and Chart.js 4.5+ architectures. All credit for the original
[solid-chartjs](https://github.com/s0ftik3/solid-chartjs) library and its initial implementation goes to the original
[authors](https://github.com/s0ftik3).

## Disclaimer

Please note: This library is by no means a professional or production-ready solution. It was developed out of
necessity for personal projects, and it may not meet the quality or stability standards required for a fully-fledged
production environment. It is intended for personal use and experimentation, and contributions are highly encouraged
to improve its functionality and stability.

## Changelog

Detailed changes for each release, including the breaking changes in 2.0.0, are documented in the
[CHANGELOG.md](./CHANGELOG.md).
