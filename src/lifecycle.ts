/** How many times the canvas is checked before giving up (about 5 seconds at 60 fps). */
export const MAX_TRIES = 300;

/** A warning is logged on every try that is a multiple of this (about every 2 seconds at 60 fps). */
export const WARN_EVERY = 120;

/** Logged with `console.warn` while the canvas is still not connected. */
export const DELAYED_MESSAGE = 'Solid-Chart: Canvas layout is delayed. Still retrying...';

/** Logged with `console.error` when the canvas is still not connected after the last try. */
export const FAILED_MESSAGE = 'Solid-Chart: Initialisation failed. Canvas never connected to DOM.';

/**
 * Where the chart component is in its life.
 *
 * - `idle`: rendered, not mounted yet.
 * - `waiting`: waiting for the canvas to be connected to the document. `tries` counts the failed checks so far.
 * - `ready`: the chart exists.
 * - `failed`: the canvas never got connected. Nothing more happens until dispose.
 * - `disposed`: unmounted. Every further event is ignored.
 */
export type LifecycleState =
  | { status: 'idle' }
  | { status: 'waiting'; tries: number }
  | { status: 'ready' }
  | { status: 'failed' }
  | { status: 'disposed' };

/**
 * Something that happened to the component.
 *
 * - `mount`: the component was mounted.
 * - `connected`: a canvas check found the canvas in the document.
 * - `retry`: a canvas check found the canvas not in the document.
 * - `typeChange`, `pluginsChange`: a prop that needs a new chart changed.
 * - `dispose`: the component is being unmounted.
 */
export type LifecycleEvent =
  'mount' | 'connected' | 'retry' | 'typeChange' | 'pluginsChange' | 'dispose';

/**
 * A side effect for the component to run, in order, after a transition.
 *
 * - `checkCanvas`: check now whether the canvas is connected, and send `connected` or `retry`.
 * - `scheduleFrame`: check the canvas again on the next animation frame.
 * - `cancelFrame`: cancel a scheduled check.
 * - `createChart`: create the chart from the current props.
 * - `destroyChart`: destroy the chart.
 * - `warn`: log {@link DELAYED_MESSAGE}.
 * - `error`: log {@link FAILED_MESSAGE}.
 * - `clearRef`: call the user's ref with `null`.
 */
export type LifecycleEffect =
  | 'checkCanvas'
  | 'scheduleFrame'
  | 'cancelFrame'
  | 'createChart'
  | 'destroyChart'
  | 'warn'
  | 'error'
  | 'clearRef';

/** The state after an event, and the effects to run for it. */
export interface Transition {
  state: LifecycleState;
  effects: LifecycleEffect[];
}

/** Counts a failed canvas check: warns on every {@link WARN_EVERY}th try and fails on try {@link MAX_TRIES}. */
function retry(tries: number): Transition {
  const next = tries + 1;
  const effects: LifecycleEffect[] = next % WARN_EVERY === 0 ? ['warn'] : [];

  if (next >= MAX_TRIES) return { state: { status: 'failed' }, effects: [...effects, 'error'] };
  return { state: { status: 'waiting', tries: next }, effects: [...effects, 'scheduleFrame'] };
}

/** The effects of `dispose` in each live state. */
const DISPOSE_EFFECTS: Record<Exclude<LifecycleState['status'], 'disposed'>, LifecycleEffect[]> = {
  idle: ['clearRef'],
  waiting: ['cancelFrame', 'clearRef'],
  ready: ['destroyChart', 'clearRef'],
  failed: ['clearRef'],
};

/**
 * The state after `event` and the effects to run for it. Pure.
 *
 * An event that is not valid in `state` returns `state` itself and no effects, so a stray event (for example one sent
 * after dispose) is harmless.
 */
export function transition(state: LifecycleState, event: LifecycleEvent): Transition {
  if (state.status === 'disposed') return { state, effects: [] };
  if (event === 'dispose') {
    return { state: { status: 'disposed' }, effects: DISPOSE_EFFECTS[state.status] };
  }

  switch (state.status) {
    case 'idle':
      if (event === 'mount')
        return { state: { status: 'waiting', tries: 0 }, effects: ['checkCanvas'] };
      break;
    case 'waiting':
      if (event === 'connected') return { state: { status: 'ready' }, effects: ['createChart'] };
      if (event === 'retry') return retry(state.tries);
      break;
    case 'ready':
      if (event === 'typeChange' || event === 'pluginsChange') {
        return { state: { status: 'waiting', tries: 0 }, effects: ['destroyChart', 'checkCanvas'] };
      }
      break;
    case 'failed':
      break;
  }

  return { state, effects: [] };
}
