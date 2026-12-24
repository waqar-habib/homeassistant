import { defineConfig } from 'vitest/config';

// One hashed ES module. Output goes to <repo>/www/ui-v2/, which Home Assistant serves as
// /local/ui-v2/ once the files are on the Pi. Old builds are kept for rollback (emptyOutDir false).
export default defineConfig({
  build: {
    outDir: '../www/ui-v2',
    emptyOutDir: false,
    target: 'es2022',
    modulePreload: false,
    rolldownOptions: {
      input: 'src/main.ts',
      output: { entryFileNames: 'habib-ui.[hash].js', codeSplitting: false },
    },
  },
  test: {
    environment: 'happy-dom',
    css: true,
    include: ['test/**/*.test.ts'],
  },
});
