import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' https://i.ytimg.com https://bikinjingle.com data:",
  'frame-src https://www.youtube-nocookie.com https://www.youtube.com',
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ');

function productionCspPlugin() {
  return {
    name: 'inject-production-csp',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;
      const cspMeta = `<meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />`;
      return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${cspMeta}`);
    }
  };
}

export default defineConfig({
  plugins: [react(), productionCspPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    fs: {
      strict: true
    }
  }
});
