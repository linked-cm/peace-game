import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    server: {
      deps: {
        // Primitives publishes CSS-module imports. Keep it in Vite's transform
        // graph so DOM tests do not hand those styles directly to Node's ESM loader.
        inline: ['@_linked/primitives'],
      },
    },
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx', 'src/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    css: {
      modules: {
        classNameStrategy: 'non-scoped',
      },
    },
  },
});
