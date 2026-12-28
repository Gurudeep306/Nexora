import { defineConfig, loadEnv, searchForWorkspaceRoot, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import { LOOK_TABLES, sanitizeLookV7, sanitizeLookWith } from './src/theme/look.ts'
import { PALETTES } from './src/theme/palettes.ts'
import { oklchToHex } from './src/theme/color.ts'
import { buildThemeCss } from './src/theme/themeCss.ts'
import { INK } from './src/theme/ink.ts'
import { routePreload } from './route-preload.ts'
import { pagesHeaders, pagesRedirects } from './pages-files.ts'
import { execFileSync } from 'node:child_process'

/** This build's id (the commit, else the time): open tabs compare it with /version.json (02-shell.md §17). */
const BUILD_ID = (() => {
  const sha = process.env.GITHUB_SHA
  if (sha) return sha.slice(0, 12)
  try {
    return execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return `t${Date.now().toString(36)}`
  }
})()

/** dist/version.json: the build an open tab should be on (served with no-store). */
function versionFile(): Plugin {
  return {
    name: 'nexora-version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD_ID }) + '\n' })
    },
  }
}

const THEME_CSS = 'virtual:nexora-theme.css'
const RESOLVED_THEME_CSS = '\0' + THEME_CSS

/**
 * The theme layer, generated from src/theme (the single source of truth):
 *
 *  • virtual:nexora-theme.css — every palette × mode, accent override and
 *    font stack as CSS (see src/theme/themeCss.ts);
 *  • the first-paint script in index.html gets the look validator itself
 *    (sanitizeLookWith's source) plus the tables it validates against, and
 *    each theme's page colour per mode for <meta name="theme-color">, so the
 *    page and the app can never disagree about what a valid look is.
 */
function themeLayer(): Plugin {
  const modes = Object.fromEntries(
    PALETTES.map((p) => [p.id, [p.dark ? oklchToHex(p.dark.bg[0]) : 0, p.light ? oklchToHex(p.light.bg[0]) : 0]]),
  )
  return {
    name: 'nexora-theme-layer',
    resolveId: (id) => (id === THEME_CSS ? RESOLVED_THEME_CSS : undefined),
    load: (id) => (id === RESOLVED_THEME_CSS ? buildThemeCss() : undefined),
    transformIndexHtml: (html) =>
      html
        .replace('/*__LOOK_TABLES__*/{}', JSON.stringify(LOOK_TABLES))
        .replace('/*__PALETTE_MODES__*/{}', JSON.stringify(modes))
        .replace('/*__SANITIZE_LOOK__*/null', `(${sanitizeLookWith.toString()})`)
        .replace('/*__SANITIZE_LOOK_V7__*/null', `(${sanitizeLookV7.toString()})`)
        .replace('/*__INK_BG__*/{}', JSON.stringify({ dark: INK.dark.bg, light: INK.light.bg })),
  }
}

/**
 * Cloudflare Pages control files (_redirects, _headers) for the split deploy —
 * see pages-files.ts. GATE figures come from public/gate-fig, a symlink to
 * the repo's root public/gate-fig that Vite copies (dereferenced) into dist/.
 */
function pagesFiles(apiUrl: string | undefined): Plugin {
  return {
    name: 'nexora-pages-files',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '_redirects', source: pagesRedirects(apiUrl) })
      this.emitFile({ type: 'asset', fileName: '_headers', source: pagesHeaders(apiUrl) })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), themeLayer(), pagesFiles(loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL), versionFile(), routePreload()],
  // VITE_LABS is always defined, so a build without it drops the labs' chunks (src/config/labs.ts).
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID), 'import.meta.env.VITE_LABS': JSON.stringify(process.env.VITE_LABS ?? '') },
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(__dirname, './src') },
      // monaco-editor 0.57 only exposes its files through an exports map
      // ("monaco-editor/editor/editor.api"), but monaco-vim still imports the
      // old "monaco-editor/esm/vs/..." paths. Point those at the real files.
      { find: /^monaco-editor\/esm\/vs\/(.*?)(\.js)?$/, replacement: path.resolve(__dirname, 'node_modules/monaco-editor/esm/vs/$1.js') },
    ],
  },
  server: {
    port: 5173,
    // The engineering view gallery reads the recorded runs in
    // tests/fixtures/engineering/events (one source for tests and gallery).
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), path.resolve(__dirname, '../tests/fixtures/engineering/events'), path.resolve(__dirname, '../tests/fixtures/engineering/content'), path.resolve(__dirname, '../content/engineering')] },
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
      '/auth/github': { target: 'http://localhost:3000', changeOrigin: true },
      '/auth/google': { target: 'http://localhost:3000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:3000', changeOrigin: true },
      // GATE figures come from public/gate-fig (a symlink to the repo's
      // public/gate-fig); proxy only if that link is missing in this checkout.
      ...(fs.existsSync(path.resolve(__dirname, 'public/gate-fig'))
        ? {}
        : { '/gate-fig': { target: 'http://localhost:3000', changeOrigin: true } }),
      '/socket.io': { target: 'http://localhost:3000', ws: true },
    },
  },
  // PGlite finds its .wasm beside its own file; bundled ahead of time in dev it would look in the wrong place.
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  worker: { format: 'es' },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: { main: path.resolve(__dirname, 'index.html') },
    },
  },
}))
