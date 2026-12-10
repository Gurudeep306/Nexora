/*
  Pages that answer spoken questions about what is on screen (Nexora
  Engineering's "Ask about this", P09). A page registers a handle; when the
  mic hears a sentence that is not a command, the handle most in view (or
  used last) answers it before the site's Guru is asked. Its answer comes
  from the page's own record first and its own guarded server route second.
*/

export interface AskHandle {
  id: string
  title: string
  el: () => HTMLElement | null
  /** Answer the question; null hands it on to the site's Guru. */
  ask: (question: string) => Promise<string | null>
}

const handles = new Map<string, { h: AskHandle; touched: number }>()

export function registerAsker(h: AskHandle): () => void {
  handles.set(h.id, { h, touched: 0 })
  return () => {
    if (handles.get(h.id)?.h === h) handles.delete(h.id)
  }
}

export function touchAsker(id: string) {
  const e = handles.get(id)
  if (e) e.touched = Date.now()
}

function visibleShare(el: HTMLElement): number {
  const r = el.getBoundingClientRect()
  const h = Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0))
  return r.height > 0 ? h / Math.min(r.height, window.innerHeight) : 0
}

/** The asker the learner most likely means: on screen, touched in the last 2 minutes first. */
export function activeAsker(): AskHandle | null {
  let best: { h: AskHandle; score: number } | null = null
  const now = Date.now()
  for (const { h, touched } of handles.values()) {
    const el = h.el()
    if (!el || !el.isConnected) continue
    const share = visibleShare(el)
    if (share <= 0.15) continue
    const score = share + (now - touched < 120_000 ? 2 : 0)
    if (!best || score > best.score) best = { h, score }
  }
  return best?.h ?? null
}
