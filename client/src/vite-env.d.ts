/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API origin for the split deploy, e.g. https://api.nexoraguru.in. Empty = same origin. */
  readonly VITE_API_URL?: string
  /** Browser Sentry DSN. Unset = the Sentry SDK is left out of the bundle. */
  readonly VITE_SENTRY_DSN?: string
  readonly VITE_SENTRY_ENVIRONMENT?: string
  /** '1' keeps the builders' own pages in a production build (src/config/labs.ts); CI's browser checks only. */
  readonly VITE_LABS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** This build's id, set by vite.config.ts (docs/redesign/02-shell.md §17). */
declare const __BUILD_ID__: string
