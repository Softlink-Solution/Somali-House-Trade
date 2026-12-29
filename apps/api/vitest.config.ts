import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// SWC (unlike esbuild) emits decorator metadata — required for NestJS DI
// in tests. tsconfig.json already sets experimentalDecorators +
// emitDecoratorMetadata.
export default defineConfig({
  plugins: [swc.vite()],
  test: {
    environment: 'node',
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
