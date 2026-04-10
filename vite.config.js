import dns from 'node:dns';
dns.setDefaultResultOrder('verbatim');

import { defineConfig } from 'vite';
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
});
