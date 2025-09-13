
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    host: true,             // allow access from phone / LAN
    port: 5173,
    allowedHosts: [
        '1dcec1daa711.ngrok-free.app'      // ✅ allow ngrok domains
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:3000',  // backend (Express)
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''), 
      }
    }
  }
});
