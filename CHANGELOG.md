# Changelog

All notable changes to this project will be documented in this file.

## [2.0.0] - 2026-12-19

### 💥 Breaking

- **Typed props**: `ChartProps<TType, TData, TLabel>` is generic. `data`, `options`, `plugins` and `chartRef` are typed
  by the chart type, so `<Line>` rejects bar options and dataset properties of other chart types. `DefaultChart` infers
  the type from `type`, and the typed components are generic over the data point and label types
  (`<Line<Sale[]> …>`).
- **No index signature**: unknown props are type errors. Every prop that is not a chart prop is passed to the
  `<canvas>`. Literal data with properties Chart.js does not know (such as a custom `id`) is an excess-property error
  when written inline; it is accepted from a variable.
- **`type` is required**: there is no runtime `'line'` default any more, and the typed components reject a `type`
  prop.
- **Data is copied**: Chart.js gets its own deep copy of `data`, and no longer writes into yours (plain object or
  store). Code that read what Chart.js added to its data object (such as colours from the Colors plugin) no longer sees
  it.
- **No default size**: `width` and `height` no longer default to 512, and Chart.js sizes the chart. The 512 × 512
  canvas made every chart square; line, bar, bubble and scatter charts now get Chart.js's default 2:1 aspect ratio
  (doughnut, pie, polar area and radar charts stay square). Pass `width={512} height={512}`, or
  `options={{ aspectRatio: 1 }}`, to keep them square.
- **`ref` is cleared**: a callback `ref` gets `null` on unmount, and a variable `ref` is set to `null`.

### 🚀 Added

- **`chartRef`**: called with the Chart.js instance once it is created, and with `undefined` when it is destroyed (on
  unmount, and before a new chart is created).
- **Canvas attributes**: `id`, `class`, `style`, `role`, `aria-label`, `onClick` and any other canvas attribute or
  handler are passed to the `<canvas>`, typed as `CanvasProps`.
- **Event helpers**: `getElementAtEvent`, `getElementsAtEvent` and `getDatasetAtEvent`, which find the elements under
  a pointer event.
- **Registration utilities**: `registerFiller`, `registerDecimation`, `registerLogarithmic`, `registerTime` (needs a
  date adapter) and `registerAll`. `registerComponent` accepts arrays, such as Chart.js's `registerables`.
- **`datasetIdKey`**: on a data change, datasets are matched by this property (`'label'` by default) and keep their
  Chart.js state, so a change can be animated instead of redrawn.
- **Exported types**: `TypedChartProps` and `CanvasProps`.

### 🔧 Fixed

- **Store updates**: a change anywhere in a `data` store (for example `setData('datasets', 0, 'data', 1, 5)`) now
  updates the chart. Before, only replacing the whole `data` object did.
- **Reactive plugins**: changing `plugins` now creates a new chart with them. Before, they were read once.
- **Polar area scales**: `scales.r` options are kept for `polarArea` charts. Before, they were dropped for every type
  but `radar`.
- **Ref cleanup**: the canvas `ref` is cleared on unmount.
- **Lifecycle**: a type change while the canvas is disconnected no longer updates a destroyed chart or starts a second
  retry loop.

### 📦 Changed

- **No runtime dependencies**: `@solid-primitives/refs` is gone. The only dependencies are the `chart.js` and
  `solid-js` peers.
- **No default options**: with no `options`, Chart.js gets `{}` instead of `{ responsive: true }`. `responsive` is
  `true` by default in Chart.js, so charts look the same.
- **Chart.js 4.6**: tested against Chart.js 4.6.3. The peer range stays `^4.5.1`.
- **Build**: built with tsdown. The bundle is now `dist/index.js` with one bundled `dist/index.d.ts` (was
  `dist/solid-chart.js`); imports through the package name are unchanged.
- **Docs**: the README documents every prop, registration helper and event helper, store usage, accessibility and the
  date adapter that time scales need.

## [1.0.4] - 2026-01-10

### 🔧 Fixed

- **Initialisation Lifecycle**: Improved the `isConnected` retry logic with a
  "Circuit Breaker" pattern. The library now warns every 2 seconds during
  connection delays and gracefully halts after a maximum retry threshold (`MAX_RETRIES`).

## [1.0.3] - 2026-01-09

### 🔧 Fixed

**Component Integrity**: Fixed a bug where user-provided `type` prop would
override the intended chart type in specific components (e.g., `<Line />`).
Changed JSX prop order to `{...props} type="<chartType>"` to ensure the
hardcoded always "wins".

## [1.0.2] - 2026-01-08

### 🔧 Fixed

Added a silent `isConnected` guard to `init()` to prevent `getComputedStyle`
crashes during async renders (e.g., TanStack Query or Solid Transitions).

## [1.0.1] - 2026-01-08

### 🔧 Fixed

Documentation: Updated `README.md` typo.

## [1.0.0] - 2026-01-08

### 🚀 Added

- **Registration Utilities**: Added `registerLine`, `registerBar`,
  `registerCoreExtra`, etc., to simplify Chart.js setup without bloating the
  bundle.
- **Typed Exports**: Direct exports for `Line`, `Bar`, `Pie`, `Doughnut`,
  `Radar`, `PolarArea`, `Bubble`, and `Scatter` components.
- **ESM-First Build**: Modernized build pipeline using Vite and
  `vite-plugin-dts` for better tree-shaking and IDE support.
- **Store Unwrapping**: Integrated `unwrap` from `solid-js/store` to ensure
  Chart.js doesn't crash when receiving reactive Solid Stores or Proxies.
- **Ref Merging**: Integrated `@solid-primitives/refs` to allow users to pass
  their own refs to the chart components safely.

### 🔧 Fixed

- **Race Conditions**: Switched to a synchronous `onMount` initialisation
  pattern to ensure the `<canvas>` element is always available before Chart.js
  attempts to render.
- **Reactivity Cleanup**: Improved `onCleanup` logic to properly destroy chart
  instances and clear refs, preventing memory leaks in Single Page Applications.
- **TypeScript Support**: Full rewrite of type definitions to support TypeScript
  5.9+ and provide better IntelliSense for Chart.js options.

### 📦 Changed (Migration from `solid-chartjs`)

- **PeerDependencies**: Updated `chart.js` requirement to `^4.5.1` and
  `solid-js` to `^1.9.10`.
- **Package Structure**: Moved to a modern `exports` map in `package.json` with
  support for the `solid` entry point (source-code distribution).
- **Registration Strategy**: Removed automatic global registration in favor of
  the new explicit `register*` utilities to allow for maximum tree-shaking.

---

_Note: This project is a modernised port of [s0ftik3/solid-chartjs](https://github.com/s0ftik3/solid-chartjs)._
