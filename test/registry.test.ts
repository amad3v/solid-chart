import type { Plugin } from 'chart.js';

import { Chart, registerables } from 'chart.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  registerAll,
  registerBar,
  registerBubble,
  registerComponent,
  registerCore,
  registerCoreExtra,
  registerDecimation,
  registerDoughnut,
  registerFiller,
  registerLine,
  registerLogarithmic,
  registerPie,
  registerPolarArea,
  registerRadar,
  registerScatter,
  registerTime,
} from '../src';

/** Ids a helper must register, by registry. */
interface Expected {
  controllers?: string[];
  elements?: string[];
  scales?: string[];
  plugins?: string[];
}

/** The ids in `expected` that are not in `Chart.registry`. */
function missing(expected: Expected): string[] {
  const { controllers, elements, scales, plugins } = Chart.registry;
  return [
    ...(expected.controllers ?? []).filter((id) => !controllers.get(id)),
    ...(expected.elements ?? []).filter((id) => !elements.get(id)),
    ...(expected.scales ?? []).filter((id) => !scales.get(id)),
    ...(expected.plugins ?? []).filter((id) => !plugins.get(id)),
  ];
}

/** Everything Chart.js ships, so each test checks that its helper alone registers what it needs. */
const all: Expected = {
  controllers: ['bar', 'bubble', 'doughnut', 'line', 'pie', 'polarArea', 'radar', 'scatter'],
  elements: ['arc', 'bar', 'line', 'point'],
  scales: ['category', 'linear', 'logarithmic', 'radialLinear', 'time', 'timeseries'],
  plugins: ['colors', 'decimation', 'filler', 'legend', 'subtitle', 'title', 'tooltip'],
};

beforeEach(() => {
  expect(missing(all)).toEqual(Object.values(all).flat());
});

afterEach(() => {
  Chart.unregister(...registerables);
});

describe('registry helpers', () => {
  it.each<[string, () => void, Expected]>([
    ['registerCore', registerCore, { plugins: ['tooltip', 'legend'] }],
    [
      'registerCoreExtra',
      registerCoreExtra,
      { plugins: ['title', 'tooltip', 'legend', 'colors', 'subtitle'] },
    ],
    [
      'registerLine',
      registerLine,
      { controllers: ['line'], elements: ['point', 'line'], scales: ['category', 'linear'] },
    ],
    [
      'registerBar',
      registerBar,
      { controllers: ['bar'], elements: ['bar'], scales: ['category', 'linear'] },
    ],
    [
      'registerRadar',
      registerRadar,
      { controllers: ['radar'], elements: ['point', 'line'], scales: ['radialLinear'] },
    ],
    ['registerDoughnut', registerDoughnut, { controllers: ['doughnut'], elements: ['arc'] }],
    ['registerPie', registerPie, { controllers: ['pie'], elements: ['arc'] }],
    [
      'registerPolarArea',
      registerPolarArea,
      { controllers: ['polarArea'], elements: ['arc'], scales: ['radialLinear'] },
    ],
    [
      'registerBubble',
      registerBubble,
      { controllers: ['bubble'], elements: ['point'], scales: ['linear'] },
    ],
    [
      'registerScatter',
      registerScatter,
      { controllers: ['scatter'], elements: ['point'], scales: ['linear'] },
    ],
    ['registerFiller', registerFiller, { plugins: ['filler'] }],
    ['registerDecimation', registerDecimation, { plugins: ['decimation'] }],
    ['registerLogarithmic', registerLogarithmic, { scales: ['logarithmic'] }],
    ['registerTime', registerTime, { scales: ['time', 'timeseries'] }],
    ['registerAll', registerAll, all],
  ])('%s registers what its charts need', (_name, register, expected) => {
    register();

    expect(missing(expected)).toEqual([]);
  });

  it('registerComponent registers the given components', () => {
    const plugin: Plugin = { id: 'custom' };

    registerComponent(plugin);

    expect(missing({ plugins: ['custom'] })).toEqual([]);
    Chart.unregister(plugin);
  });
});
