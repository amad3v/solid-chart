import type { ChartComponentLike } from 'chart.js';

import {
  ArcElement,
  BarController,
  BarElement,
  BubbleController,
  CategoryScale,
  Chart,
  Colors,
  Decimation,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  LogarithmicScale,
  PieController,
  PointElement,
  PolarAreaController,
  RadarController,
  RadialLinearScale,
  registerables,
  ScatterController,
  SubTitle,
  TimeScale,
  TimeSeriesScale,
  Title,
  Tooltip,
} from 'chart.js';

/**
 * Registers controllers, elements, scales or plugins with Chart.js, for every chart. Use it for third-party plugins
 * and for anything the other helpers do not cover.
 * @see https://www.chartjs.org/docs/latest/getting-started/integration.html
 */
export const registerComponent = (...args: ChartComponentLike[]) => Chart.register(...args);

/** The tooltip and legend plugins. */
export const registerCore = () => registerComponent(Tooltip, Legend);

/** The title, tooltip, legend, colors and subtitle plugins. */
export const registerCoreExtra = () => registerComponent(Title, Tooltip, Legend, Colors, SubTitle);

/** What a line chart needs: its controller, the category and linear scales, and the point and line elements. */
export const registerLine = () =>
  registerComponent(LineController, CategoryScale, LinearScale, PointElement, LineElement);

/** What a bar chart needs: its controller, the category and linear scales, and the bar element. */
export const registerBar = () =>
  registerComponent(BarController, CategoryScale, LinearScale, BarElement);

/** What a radar chart needs: its controller, the radial linear scale, and the point and line elements. */
export const registerRadar = () =>
  registerComponent(RadarController, RadialLinearScale, PointElement, LineElement);

/** What a doughnut chart needs: its controller and the arc element. */
export const registerDoughnut = () => registerComponent(DoughnutController, ArcElement);

/** What a pie chart needs: its controller and the arc element. */
export const registerPie = () => registerComponent(PieController, ArcElement);

/** What a polar area chart needs: its controller, the radial linear scale and the arc element. */
export const registerPolarArea = () =>
  registerComponent(PolarAreaController, RadialLinearScale, ArcElement);

/** What a bubble chart needs: its controller, the linear scale and the point element. */
export const registerBubble = () => registerComponent(BubbleController, LinearScale, PointElement);

/** What a scatter chart needs: its controller, the linear scale and the point element. */
export const registerScatter = () =>
  registerComponent(ScatterController, LinearScale, PointElement);

/**
 * The Filler plugin, for area charts and any dataset with `fill`.
 * @see https://www.chartjs.org/docs/latest/charts/area.html
 */
export const registerFiller = () => registerComponent(Filler);

/**
 * The Decimation plugin, which thins out large line datasets.
 * @see https://www.chartjs.org/docs/latest/configuration/decimation.html
 */
export const registerDecimation = () => registerComponent(Decimation);

/**
 * The logarithmic scale.
 * @see https://www.chartjs.org/docs/latest/axes/cartesian/logarithmic.html
 */
export const registerLogarithmic = () => registerComponent(LogarithmicScale);

/**
 * The time and time series scales. They also need a date adapter, such as `chartjs-adapter-date-fns`, imported once.
 * @see https://www.chartjs.org/docs/latest/axes/cartesian/time.html
 */
export const registerTime = () => registerComponent(TimeScale, TimeSeriesScale);

/**
 * Every controller, element, scale and plugin Chart.js ships. Simple, but it gives up tree-shaking.
 */
export const registerAll = () => registerComponent(...registerables);
