import { defineConfig } from 'tsdown';
import solid from 'unplugin-solid/rolldown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  dts: true,
  sourcemap: true,
  clean: true,
  plugins: [solid()],
  publint: true,
  attw: { profile: 'esm-only' },
});
