import 'vitest-canvas-mock';

import { cleanup } from '@solidjs/testing-library';
import { afterEach, vi } from 'vitest';

/** No-op `ResizeObserver`: jsdom has none, and Chart.js observes the canvas container of a responsive chart. */
class ResizeObserverStub {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

vi.stubGlobal('ResizeObserver', ResizeObserverStub);

// Without vitest globals, the testing library cannot register its own cleanup.
afterEach(() => {
  cleanup();
});
