<<<<<<< HEAD
import path from 'path';
import { defineConfig } from 'vitest/config';
=======
import { defineConfig } from 'vitest/config'
import path from 'path'
>>>>>>> 07d8607 (add games API unit tests (AI Assisted))

export default defineConfig({
  resolve: {
    alias: {
      // Match tsconfig @/* for cleaner imports in tests
      '@': path.resolve(process.cwd(), '.'),
    },
  },
  test: {
    environment: 'node',
    include: ['**/*.{test,spec}.{ts,tsx}'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
