import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    target: 'es2022',
    lib: { entry: 'src/house-dive-card.ts', formats: ['es'], fileName: () => 'house-dive-card.js' },
  },
  test: { environment: 'jsdom', include: ['test/**/*.test.ts'] },
});
