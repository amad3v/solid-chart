import type { TypedChartProps } from '@amad3v/solid-chart';

import { batch, createSignal } from 'solid-js';
import { createStore } from 'solid-js/store';

import { Bar, getElementAtEvent, Line, PolarArea } from '@amad3v/solid-chart';

/**
 * The Chart.js instance of a bar chart, as `chartRef` gives it. An app with `chart.js` installed can write
 * `Chart<'bar'>` instead.
 */
type BarChart = Parameters<NonNullable<TypedChartProps<'bar'>['chartRef']>>[0];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** A whole number from 0 to 20. */
const randomValue = () => Math.round(Math.random() * 20);

/** A bar chart fed by a store, with the clicked bar shown under it. */
function Sales() {
  const [sales, setSales] = createStore({
    labels: MONTHS.slice(0, 4),
    datasets: [
      { label: 'Online', data: [12, 19, 3, 5] },
      { label: 'In store', data: [7, 11, 9, 14] },
    ],
  });
  const [clicked, setClicked] = createSignal('Click a bar.');
  let chart: BarChart;

  // `batch` makes several store changes update the chart once.
  const randomise = () => {
    batch(() => {
      sales.datasets.forEach((_, i) => {
        setSales('datasets', i, 'data', (values) => values.map(randomValue));
      });
    });
  };

  const addMonth = () => {
    batch(() => {
      setSales('labels', (labels) => [...labels, MONTHS[labels.length % MONTHS.length]]);
      sales.datasets.forEach((_, i) => {
        setSales('datasets', i, 'data', (values) => [...values, randomValue()]);
      });
    });
  };

  const removeMonth = () => {
    batch(() => {
      setSales('labels', (labels) => labels.slice(0, -1));
      sales.datasets.forEach((_, i) => {
        setSales('datasets', i, 'data', (values) => values.slice(0, -1));
      });
    });
  };

  const showClicked = (event: MouseEvent) => {
    if (!chart) return;
    const item = getElementAtEvent(chart, event).at(0);
    if (!item) return;
    const dataset = sales.datasets[item.datasetIndex];
    setClicked(
      `${dataset.label}, ${sales.labels[item.index]}: ${String(dataset.data[item.index])}`,
    );
  };

  return (
    <section>
      <h2>Sales (store, chartRef and click events)</h2>
      <div class="chart">
        <Bar
          data={sales}
          updateMode="default"
          chartRef={(instance) => {
            chart = instance;
          }}
          onClick={showClicked}
          role="img"
          aria-label="Monthly sales, online and in store"
        />
      </div>
      <p>{clicked()}</p>
      <button onClick={randomise}>Randomise</button>
      <button onClick={addMonth}>Add a month</button>
      <button onClick={removeMonth}>Remove a month</button>
    </section>
  );
}

const traffic = {
  labels: ['Search', 'Direct', 'Social', 'Email', 'Referral'],
  datasets: [{ label: 'Visits', data: [42, 28, 17, 9, 14] }],
};

/** A polar area chart with options for its radial `r` scale. */
function Traffic() {
  return (
    <section>
      <h2>Traffic sources (polar area)</h2>
      <div class="chart">
        <PolarArea
          data={traffic}
          options={{ scales: { r: { ticks: { stepSize: 10 } } } }}
          role="img"
          aria-label="Visits per traffic source, most from search"
        />
      </div>
    </section>
  );
}

const visitors = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    { label: 'Visitors', data: [120, 150, 170, 140, 190, 90, 80], fill: true, tension: 0.3 },
  ],
};

/** An area chart: a line chart whose dataset is filled, which needs the Filler plugin. */
function Visitors() {
  return (
    <section>
      <h2>Visitors (area)</h2>
      <div class="chart">
        <Line
          data={visitors}
          role="img"
          aria-label="Visitors per day of the week, highest on Friday"
        />
      </div>
    </section>
  );
}

function App() {
  return (
    <main>
      <h1>solid-chart examples</h1>
      <Sales />
      <Traffic />
      <Visitors />
    </main>
  );
}

export default App;
