/*
  The Browser window view's state (VISUALS.md §7.1, "the browser, the real
  page inside its window"): what the learner's browser holds at the end of a
  step, folded from the Browser model's events. The address bar, the page
  (its title, links and forms, or the "resend?" question), the history, the
  cookie jar, the cache and the page's own requests (fetch, CORS). Each item
  says whether the current step changed it, so the window lights only that.
*/
import type { EngineEvent } from '../../contracts.ts'
import { stepLines, upTo, inStep, type StepRange } from '../run.ts'
import type { Translator } from '../../i18n/t.ts'

export const BROWSER_KINDS: ReadonlySet<string> = new Set([
  'nav.start', 'nav.error', 'form.submit', 'http.send', 'http.receive', 'redirect.follow', 'cookie.set', 'cookie.reject',
  'cache.hit', 'cache.miss', 'cache.revalidate', 'cache.bypass', 'cache.store', 'history.push', 'history.replace', 'history.traverse',
  'page.load', 'reload.confirm', 'reload.answer', 'fetch.start', 'fetch.done', 'fetch.fail', 'http.lost', 'cors.preflight', 'cors.allow', 'cors.block',
])

export interface Changed {
  /** the event that last changed it */
  seq: number
  /** changed in the current step (the window lights it) */
  now: boolean
}

export interface BrowserState {
  url: string
  /** a request is out and the page is not shown yet */
  loading: boolean
  page: { url: string; status: number; title: string; links: { href: string; text: string }[]; forms: { id: string | null; method: string; action: string }[] } & Changed | null
  /** the browser asks before sending a POST again (reload.confirm) */
  dialog: ({ url: string; method: string } & Changed) | null
  history: { url: string; method: string }[]
  index: number
  historyChanged: Changed | null
  cookies: ({ name: string; value: string; domain: string; path: string; httpOnly: boolean; secure: boolean; sameSite: string } & Changed)[]
  refused: ({ name: string; rule: string } & Changed)[]
  cache: ({ url: string; stored: boolean; last: 'hit' | 'miss' | 'revalidate' | 'bypass' | 'store'; rule: string } & Changed)[]
  fetches: ({ url: string; method: string; status: number | null; ok: boolean | null; blocked: string | null; lost?: boolean } & Changed)[]
  error: (Changed & { url: string; error: string }) | null
}

const str = (v: unknown) => (v === undefined || v === null ? '' : String(v))

export function browserState(events: readonly EngineEvent[], steps: readonly StepRange[], step: number): BrowserState {
  const st: BrowserState = { url: '', loading: false, page: null, dialog: null, history: [], index: -1, historyChanged: null, cookies: [], refused: [], cache: [], fetches: [], error: null }
  const mark = (seq: number): Changed => ({ seq, now: inStep(steps, step, seq) })
  for (const e of upTo(events, steps, step)) {
    const d = e.data as Record<string, unknown>
    const rule = str(e.cause?.rule)
    switch (e.kind) {
      case 'nav.start':
        st.url = str(d.url)
        st.loading = true
        st.dialog = null
        st.error = null
        break
      case 'nav.error':
        st.loading = false
        st.error = { url: str(d.url), error: str(d.error), ...mark(e.seq) }
        break
      case 'page.load':
        st.loading = false
        st.url = str(d.url)
        st.page = {
          url: str(d.url),
          status: Number(d.status),
          title: str(d.title),
          links: ((d.links as { href?: string; text?: string }[]) ?? []).map((l) => ({ href: str(l.href), text: str(l.text) })),
          forms: ((d.forms as { id?: string | null; method?: string; action?: string }[]) ?? []).map((f) => ({ id: f.id ?? null, method: str(f.method || 'GET').toUpperCase(), action: str(f.action) })),
          ...mark(e.seq),
        }
        break
      case 'reload.confirm':
        st.dialog = { url: str(d.url), method: str(d.method), ...mark(e.seq) }
        break
      case 'reload.answer':
        st.dialog = null
        break
      case 'history.push':
      case 'history.replace': {
        const entry = { url: str(d.url), method: str(d.method) }
        const i = Number(d.index)
        st.history = st.history.slice(0, e.kind === 'history.push' ? i : i + 1)
        st.history[i] = entry
        st.index = i
        st.historyChanged = mark(e.seq)
        break
      }
      case 'history.traverse':
        st.index = Number(d.to)
        st.historyChanged = mark(e.seq)
        break
      case 'cookie.set': {
        const c = { name: str(d.name), value: str(d.value), domain: str(d.domain), path: str(d.path), httpOnly: !!d.httpOnly, secure: !!d.secure, sameSite: str(d.sameSite), ...mark(e.seq) }
        const i = st.cookies.findIndex((x) => x.name === c.name && x.domain === c.domain && x.path === c.path)
        if (i >= 0) st.cookies[i] = c
        else st.cookies.push(c)
        break
      }
      case 'cookie.reject':
        st.refused.push({ name: str(d.name), rule, ...mark(e.seq) })
        break
      case 'cache.hit':
      case 'cache.miss':
      case 'cache.revalidate':
      case 'cache.bypass':
      case 'cache.store': {
        const url = str(d.url)
        const last = e.kind.slice(6) as BrowserState['cache'][number]['last']
        const i = st.cache.findIndex((x) => x.url === url)
        const had = i >= 0 ? st.cache[i] : null
        const stored = e.kind === 'cache.store' ? !!d.stored : had?.stored ?? false
        const entry = { url, stored, last, rule, ...mark(e.seq) }
        if (i >= 0) st.cache[i] = entry
        else st.cache.push(entry)
        break
      }
      case 'fetch.start':
        st.fetches.push({ url: str(d.url), method: str(d.method), status: null, ok: null, blocked: null, ...mark(e.seq) })
        break
      case 'cors.block': {
        const f = [...st.fetches].reverse().find((x) => x.url === str(d.url))
        if (f) Object.assign(f, { blocked: rule || 'cors', ...mark(e.seq) })
        break
      }
      case 'fetch.done': {
        // after a redirect the answer's address is the last hop's, so the latest open request is the one answered
        const open = [...st.fetches].reverse()
        const f = open.find((x) => x.url === str(d.url) && x.ok === null) ?? open.find((x) => x.ok === null)
        if (f) Object.assign(f, { status: Number(d.status), ok: !!d.ok, ...mark(e.seq) })
        break
      }
      case 'fetch.fail': {
        // the answer was lost on the way (a network error): page code gets no status
        const f = [...st.fetches].reverse().find((x) => x.url === str(d.url) && x.ok === null)
        if (f) Object.assign(f, { status: null, ok: false, lost: true, ...mark(e.seq) })
        break
      }
    }
  }
  return st
}

/** The Browser window's step list (CONTRACTS.md C5). */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return stepLines(events, steps, step, t, BROWSER_KINDS)
}
