import type { ChartOptions } from 'chart.js';

import { describe, expect, it } from 'vitest';

import { sanitizeOptions } from '../src/options';

const withR = (): ChartOptions => ({ scales: { r: { max: 10 }, x: { max: 5 } } });

describe('sanitizeOptions', () => {
  it.each(['radar', 'polarArea'] as const)('keeps the r scale for %s charts', (type) => {
    expect(sanitizeOptions(type, withR())).toEqual(withR());
  });

  it.each(['line', 'bar', 'pie', 'scatter'] as const)(
    'drops the r scale for %s charts and keeps the other scales',
    (type) => {
      expect(sanitizeOptions(type, withR())).toEqual({ scales: { x: { max: 5 } } });
    },
  );

  it('does not change the options passed in', () => {
    const options = withR();

    sanitizeOptions('line', options);

    expect(options).toEqual(withR());
  });

  it('returns a new object, so Chart.js can write to it', () => {
    const options: ChartOptions = { animation: false };

    const result = sanitizeOptions('line', options);

    expect(result).not.toBe(options);
    expect(result).toEqual(options);
  });
});
