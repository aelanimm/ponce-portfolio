import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: `${projectRoot}index.html`,
        portfolio: `${projectRoot}portfolio.html`,
        landing: `${projectRoot}landing.html`
      }
    }
  }
});
