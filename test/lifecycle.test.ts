import type { LifecycleEffect, LifecycleEvent, LifecycleState } from '../src/lifecycle';

import { describe, expect, it } from 'vitest';

import { MAX_TRIES, transition, WARN_EVERY } from '../src/lifecycle';

const idle: LifecycleState = { status: 'idle' };
const ready: LifecycleState = { status: 'ready' };
const failed: LifecycleState = { status: 'failed' };
const disposed: LifecycleState = { status: 'disposed' };
const waiting = (tries: number): LifecycleState => ({ status: 'waiting', tries });

describe('transition', () => {
  it('goes from idle to waiting on mount and checks the canvas', () => {
    expect(transition(idle, 'mount')).toEqual({ state: waiting(0), effects: ['checkCanvas'] });
  });

  it('goes from waiting to ready when the canvas is connected and creates the chart', () => {
    expect(transition(waiting(7), 'connected')).toEqual({
      state: ready,
      effects: ['createChart'],
    });
  });

  it('counts a retry and schedules a frame while under the limit', () => {
    expect(transition(waiting(0), 'retry')).toEqual({
      state: waiting(1),
      effects: ['scheduleFrame'],
    });
  });

  it('fails without scheduling a frame on the last try', () => {
    expect(transition(waiting(MAX_TRIES - 1), 'retry')).toEqual({
      state: failed,
      effects: ['error'],
    });
  });

  it('warns on tries 120 and 240 and fails on try 300', () => {
    const warnings: number[] = [];
    const errors: number[] = [];
    let state = waiting(0);

    for (let tryNumber = 1; state.status === 'waiting'; tryNumber++) {
      const result = transition(state, 'retry');
      if (result.effects.includes('warn')) warnings.push(tryNumber);
      if (result.effects.includes('error')) errors.push(tryNumber);
      state = result.state;
    }

    expect([WARN_EVERY, MAX_TRIES]).toEqual([120, 300]);
    expect(warnings).toEqual([120, 240]);
    expect(errors).toEqual([300]);
    expect(state).toEqual(failed);
  });

  it('warns and still schedules a frame on a warning try', () => {
    expect(transition(waiting(WARN_EVERY - 1), 'retry')).toEqual({
      state: waiting(WARN_EVERY),
      effects: ['warn', 'scheduleFrame'],
    });
  });

  it.each<LifecycleEvent>(['typeChange', 'pluginsChange'])(
    'destroys the chart and checks the canvas again on %s from ready',
    (event) => {
      expect(transition(ready, event)).toEqual({
        state: waiting(0),
        effects: ['destroyChart', 'checkCanvas'],
      });
    },
  );

  it.each<{ from: LifecycleState; effects: LifecycleEffect[] }>([
    { from: idle, effects: ['clearRef'] },
    { from: waiting(3), effects: ['cancelFrame', 'clearRef'] },
    { from: ready, effects: ['destroyChart', 'clearRef'] },
    { from: failed, effects: ['clearRef'] },
  ])('goes from $from.status to disposed on dispose', ({ from, effects }) => {
    expect(transition(from, 'dispose')).toEqual({ state: disposed, effects });
  });

  describe('ignores an invalid event', () => {
    const invalid: [LifecycleState, LifecycleEvent][] = [
      [idle, 'retry'],
      [idle, 'connected'],
      [idle, 'typeChange'],
      [idle, 'pluginsChange'],
      [waiting(3), 'mount'],
      [waiting(3), 'typeChange'],
      [waiting(3), 'pluginsChange'],
      [ready, 'mount'],
      [ready, 'retry'],
      [ready, 'connected'],
      [failed, 'mount'],
      [failed, 'retry'],
      [failed, 'connected'],
      [failed, 'typeChange'],
      [failed, 'pluginsChange'],
      [disposed, 'mount'],
      [disposed, 'retry'],
      [disposed, 'connected'],
      [disposed, 'typeChange'],
      [disposed, 'pluginsChange'],
      [disposed, 'dispose'],
    ];

    it.each(invalid)('%o on %s, keeping the same state and running nothing', (state, event) => {
      const result = transition(state, event);

      expect(result.state).toBe(state);
      expect(result.effects).toEqual([]);
    });
  });
});
