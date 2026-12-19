/*
  Errors (docs/redesign/02-shell.md §15). When a page breaks it says so
  plainly inside the main column — the sidebar and top bar keep working —
  with one way to recover and one reference to report. "Try again" re-renders
  the page without a reload; "Reload page" reloads. A chunk that no longer
  exists after a deploy (an old tab) says "NexoraGuru was updated" instead,
  and reloads once by itself if the person has been idle for 10 s.

  Each failure is reported once to POST /api/client-errors (anonymous, small,
  no page content): the reference, the path without its query, the message,
  the first 2 KB of the stack and the build.

  AppErrorBoundary is the same block for a crash above the frame: centred,
  the still mark, and only "Reload page" and "Copy details".
*/
import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { TriangleAlert, Copy, Check } from '@/components/icon/lucide'



const CHUNK_RELOAD_KEY = 'nexora:chunk-reload'
const IDLE_RELOAD_MS = 10_000

export function newRef(): string {
  const r = Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X')
  return `NG-${r.padEnd(6, 'X')}`
}

export function isChunkError(error: unknown): boolean {
  const m = error instanceof Error ? `${error.name} ${error.message}` : String(error)
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk [\w-]+ failed/i.test(m)
}

const sent = new Set<string>()
export function reportError(ref: string, error: unknown, kind: 'page' | 'app' | 'chunk' | 'panel') {
  if (sent.has(ref)) return
  sent.add(ref)
  const e = error instanceof Error ? error : new Error(String(error))
  const body = JSON.stringify({
    ref,
    kind,
    route: location.pathname,
    message: `${e.name}: ${e.message}`.slice(0, 300),
    stack: (e.stack ?? '').slice(0, 2048),
    build: typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : '',
  })
  try {
    void fetch('/api/client-errors', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true, credentials: 'omit' }).catch(() => {})
  } catch {
    /* reporting never breaks the page */
  }
}

function CopyRef({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1500)
    return () => clearTimeout(t)
  }, [done])
  return (
    <>
      <button type="button" className="pe-copy" onClick={() => void navigator.clipboard?.writeText(text).then(() => setDone(true))}>
        <Icon icon={done ? Check : Copy} size={16} />
        {label}
      </button>
      <span className="sr-only" aria-live="polite">
        {done ? 'Copied' : ''}
      </span>
    </>
  )
}

function useOffline(): boolean {
  const [off, setOff] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  useEffect(() => {
    const on = () => setOff(!navigator.onLine)
    window.addEventListener('online', on)
    window.addEventListener('offline', on)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', on)
    }
  }, [])
  return off
}

/** The block a broken page shows (also used by the app-level boundary). */
export function ErrorBlock({ refId, chunk, onRetry, app = false }: { refId: string; chunk: boolean; onRetry?: () => void; app?: boolean }) {
  const offline = useOffline()
  const head = useRef<HTMLHeadingElement>(null) // the page's one h1 while it is broken
  useEffect(() => head.current?.focus(), [])
  // An old tab after a deploy: reload once by itself if the person is not doing anything.
  useEffect(() => {
    if (!chunk) return
    let done = false
    try {
      done = sessionStorage.getItem(CHUNK_RELOAD_KEY) === '1'
    } catch {
      /* no storage: never auto-reload */
      done = true
    }
    if (done) return
    let t = setTimeout(go, IDLE_RELOAD_MS)
    function go() {
      try {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, '1')
      } catch {
        return
      }
      location.reload()
    }
    const busy = () => {
      clearTimeout(t)
      t = setTimeout(go, IDLE_RELOAD_MS)
    }
    window.addEventListener('pointerdown', busy)
    window.addEventListener('keydown', busy)
    return () => {
      clearTimeout(t)
      window.removeEventListener('pointerdown', busy)
      window.removeEventListener('keydown', busy)
    }
  }, [chunk])
  // Offline: "Try again" happens by itself when the connection is back.
  useEffect(() => {
    if (!offline || !onRetry) return
    const back = () => onRetry()
    window.addEventListener('online', back, { once: true })
    return () => window.removeEventListener('online', back)
  }, [offline, onRetry])

  const title = chunk ? 'NexoraGuru was updated' : app ? 'NexoraGuru didn’t load' : 'This page didn’t load'
  const line = chunk
    ? 'Reload to get the new version.'
    : offline
      ? 'You’re offline. This page will load when you’re back.'
      : 'It isn’t anything you did. Try again; if it keeps happening, send us the reference.'
  return (
    <div className="pe" role="alert" data-app={app || undefined}>
      <Icon icon={TriangleAlert} size={20} className="pe-icon" />
      <h1 ref={head} tabIndex={-1} className="pe-title">
        {title}
      </h1>
      <p className="pe-line">{line}</p>
      {!chunk && (
        <p className="pe-ref">
          Reference <span className="pe-ref-id">{refId}</span> <CopyRef text={app ? `${refId} ${location.pathname}` : refId} label={app ? 'Copy details' : 'Copy'} />
        </p>
      )}
      <div className="pe-actions">
        {chunk || app ? (
          <Button onClick={() => location.reload()}>Reload page</Button>
        ) : (
          <>
            <Button onClick={onRetry}>Try again</Button>
            <Button variant="link" onClick={() => location.reload()}>
              Reload page
            </Button>
            <Button variant="link" render={<a href="/hub" />}>
              Go to Home
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

interface State {
  error: unknown
  ref: string | null
  attempt: number
}

/** Wraps a page: a crash shows ErrorBlock in its place; Try again re-renders it. */
export class PageErrorBoundary extends Component<{ children: ReactNode; kind?: 'page' | 'panel' }, State> {
  state: State = { error: null, ref: null, attempt: 0 }

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error, ref: newRef() }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    const ref = this.state.ref ?? newRef()
    console.error(`[page error ${ref}]`, error, info.componentStack)
    reportError(ref, error, isChunkError(error) ? 'chunk' : (this.props.kind ?? 'page'))
  }

  retry = () => this.setState((s) => ({ error: null, ref: null, attempt: s.attempt + 1 }))

  render() {
    if (!this.state.error) return <PageAttempt key={this.state.attempt}>{this.props.children}</PageAttempt>
    return <ErrorBlock refId={this.state.ref ?? ''} chunk={isChunkError(this.state.error)} onRetry={this.retry} />
  }
}

/** A fresh subtree per attempt, so "Try again" re-runs the page's own effects and requests. */
function PageAttempt({ children }: { children: ReactNode }) {
  return <>{children}</>
}

/** Above the frame: if the shell itself fails, the whole window shows the block. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, ref: null, attempt: 0 }

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error, ref: newRef() }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    const ref = this.state.ref ?? newRef()
    console.error(`[app error ${ref}]`, error, info.componentStack)
    reportError(ref, error, isChunkError(error) ? 'chunk' : 'app')
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="pe-app">
        <ErrorBlock refId={this.state.ref ?? ''} chunk={isChunkError(this.state.error)} app />
      </div>
    )
  }
}
