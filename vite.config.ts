import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/pumpapi-advanced': {
        target: 'https://advanced-api-v2.pump.fun',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/pumpapi-advanced/, ''),
      },
      '/pumpapi': {
        target: 'https://frontend-api-v3.pump.fun',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/pumpapi/, ''),
      },
      '/dexscreener': {
        target: 'https://api.dexscreener.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/dexscreener/, ''),
      },
      '/coingecko': {
        target: 'https://api.coingecko.com/api/v3',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/coingecko/, ''),
      },
      '/rugcheck': {
        target: 'https://api.rugcheck.xyz/v1',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/rugcheck/, ''),
      },
    },
  },
})
