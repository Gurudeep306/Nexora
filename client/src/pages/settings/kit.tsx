/*
  The settings kit (docs/redesign/06 E0): a Section is a summary on the left
  (title and one line) and a solid box on the right; rows inside the box are
  separated by hairlines, the label and its description on the left and the
  control on the right. Personal /api/settings keys save at once and say
  "Saved" quietly; a failed save puts the value back and says so in the row.
*/
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from '@/lib/api'

export function Section({ id, title, line, action, children }: { id?: string; title: string; line?: ReactNode; action?: ReactNode; children: ReactNode }) {
  const hid = `${id ?? title.toLowerCase().replace(/\W+/g, '-')}-h`
  return (
    <section id={id} className="st-section" aria-labelledby={hid}>
      <div className="st-summary">
        <h2 id={hid} className="st-h">
          {title}
        </h2>
        {line && <p className="st-line">{line}</p>}
        {action && <div className="st-action">{action}</div>}
      </div>
      <div className="st-box">{children}</div>
    </section>
  )
}

export function Row({ id, label, htmlFor, description, error, children }: { id?: string; label: ReactNode; htmlFor?: string; description?: ReactNode; error?: string | null; children?: ReactNode }) {
  return (
    <div id={id} className="st-row">
      <div className="st-row-text">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="st-row-label">
            {label}
          </label>
        ) : (
          <span className="st-row-label">{label}</span>
        )}
        {description && <span className="st-row-desc">{description}</span>}
        {error && (
          <span className="st-row-err" role="alert">
            {error}
          </span>
        )}
      </div>
      {children && <div className="st-row-ctl">{children}</div>}
    </div>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="st-note">{children}</p>
}

/** One quiet line under a box while a value is being saved, then "Saved". */
export function SavedLine({ state }: { state: 'idle' | 'saving' | 'saved' | 'error' }) {
  return (
    <p className="st-saved" aria-live="polite" data-state={state}>
      {state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved' : state === 'error' ? "Couldn't save. Try again." : ''}
    </p>
  )
}

type Settings = Record<string, string>
interface SettingsCtx {
  settings: Settings | null
  error: string | null
  reload: () => void
  /** Saves personal keys at once; resolves false (and puts the old values back) when it fails. */
  save: (patch: Settings) => Promise<boolean>
}
const Ctx = createContext<SettingsCtx | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    let live = true
    api
      .get<{ ok: true; settings: Settings }>('/api/settings')
      .then((r) => live && (setSettings(r.settings ?? {}), setError(null)))
      .catch(() => live && setError("Couldn't load your settings."))
    return () => {
      live = false
    }
  }, [n])
  const save = useCallback(
    async (patch: Settings) => {
      const before = settings
      setSettings((s) => ({ ...(s ?? {}), ...patch }))
      try {
        await api.post('/api/settings', patch)
        return true
      } catch {
        setSettings(before)
        return false
      }
    },
    [settings],
  )
  return <Ctx.Provider value={{ settings, error, reload: () => setN((x) => x + 1), save }}>{children}</Ctx.Provider>
}

export function useSettings(): SettingsCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSettings needs SettingsProvider')
  return c
}

/** A save with its "Saving… / Saved" state for one block. */
export function useSaveState() {
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  useEffect(() => {
    if (state !== 'saved') return
    const t = window.setTimeout(() => setState('idle'), 1600)
    return () => window.clearTimeout(t)
  }, [state])
  const run = useCallback(async (fn: () => Promise<boolean>) => {
    setState('saving')
    const ok = await fn()
    setState(ok ? 'saved' : 'error')
    return ok
  }, [])
  return { state, run }
}

export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="st-row">
          <span className="st-skel" />
        </div>
      ))}
    </div>
  )
}

/** "2 h ago", "3 days ago", or the date. */
export function ago(ms: number | null | undefined): string {
  if (!ms) return ''
  const d = Date.now() - ms
  if (d < 60_000) return 'just now'
  if (d < 3_600_000) return `${Math.round(d / 60_000)} min ago`
  if (d < 86_400_000) return `${Math.round(d / 3_600_000)} h ago`
  if (d < 14 * 86_400_000) return `${Math.round(d / 86_400_000)} days ago`
  return new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}
