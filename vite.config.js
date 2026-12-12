import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

function portfolioRouteFallback() {
  const rewrite = (req, _res, next) => {
    if (req.url && /^\/portfolio(?:\/|\?|$)/.test(req.url)) {
      req.url = `/portfolio.html${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`;
    }
    next();
  };

  return {
    name: 'portfolio-route-fallback',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    }
  };
}

export default defineConfig({
  plugins: [portfolioRouteFallback()],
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
