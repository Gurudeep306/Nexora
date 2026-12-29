import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { buildThemeCss } from '../../src/theme/themeCss.ts'

const root = path.resolve(__dirname, '../../..')
export default defineConfig(({ command }) => ({
  root: __dirname,
  base: './',
  // MODELS: a folder that holds coa/live, for the dev server. The whole public folder has an index.html of its own.
  publicDir: command === 'build' ? false : process.env.MODELS,
  plugins: [react(), tailwindcss(), { name: 'theme', resolveId: (id) => (id === 'virtual:nexora-theme.css' ? '\0theme.css' : undefined), load: (id) => (id === '\0theme.css' ? buildThemeCss() : undefined) }],
  resolve: { alias: { '@': path.join(root, 'client/src') } },
  server: { fs: { allow: [root] }, strictPort: true },
  build: { outDir: process.env.OUT ?? '/tmp/live-page', emptyOutDir: true, chunkSizeWarningLimit: 4000 },
}))
