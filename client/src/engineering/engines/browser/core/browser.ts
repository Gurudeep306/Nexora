/*
  Nexora Browser (ENGINES.md §2): a browser model that does what the
  standards say a browser does, and records each decision as an event.

    navigation and history (HTML standard), asking before repeating an unsafe
    request (RFC 9110 §9.2.1), redirects (RFC 9110 §15.4), cookies
    (RFC 6265bis), the HTTP cache (RFC 9111), origins and CORS (Fetch).

  It talks to sites only through SiteHandler (CONTRACTS.md C3), one per host.
  Time is simulated: the clock starts at DEFAULT_START_MS and moves only by
  the knob "latencyMs" per network round trip and by "wait" actions, so the
  same RunRecord always gives the same events (C2).

  Actions (RunRecord.actions, and the helper methods below):
    { type: 'navigate', url }                       typing an address
    { type: 'click', selector }                     a link on the page
    { type: 'submit', selector, values?, button? }  a form on the page
    { type: 'reload' }                              asks first if the entry was not a safe request
    { type: 'answer', resend }                      the learner's answer to that question
    { type: 'back' } | { type: 'forward' }
    { type: 'fetch', url, method?, headers?, body?, credentials?, lose? }   what page code would fetch();
                                                    lose: the connection drops after the site has answered,
                                                    so the answer never arrives (a retry's reason, RFC 9110 §9.2.2)
    { type: 'wait', ms }                            time passes (cookies expire, cache entries go stale)
    { type: 'respond', status, headers?, body? }    the learner's answer for a host they play (P40)
    { type: 'raw', url, text }                      a request typed by hand, sent as written to the site at
                                                    url (like a terminal tool): no Host, cookies or cache added,
                                                    the page and history untouched. The site's HTTP/1.1 layer
                                                    reads it first (h1.ts, RFC 9112) and answers 400, 408, 501
                                                    or 505 itself when the message is broken (http.reject).

  Be the system (FEATURES.md 15): a host in `played` has no code behind it.
  When the browser sends it a request, the engine records role.ask and the
  action ends there, waiting; the learner's next action is a `respond`, which
  is recorded as role.answer and carries the browser on exactly as a site's
  answer would (cookies, cache, redirects). Any other action while a request
  waits is refused (role.refuse), so the run never forks.
*/
import type { Engine, EngineEvent, HttpRequest, HttpResponse, RunRecord, SiteHandler } from '../../../contracts.ts'
import { eventLog, type EventLog } from '../../core/log.ts'
import { rng, type Rng } from '../../core/seed.ts'
import { cookieJar, type CookieJar } from './cookies.ts'
import { httpCache, type HttpCache, type CacheMode, getField } from './cache.ts'
import { nextRequest, MAX_REDIRECTS } from './redirects.ts'
import { checkPreflight, corsCheck, exposedHeaders, FORBIDDEN_REQUEST_HEADERS, needsPreflight, preflightCache, preflightRequest, type CorsRequest } from './cors.ts'
import { boundary, entryList, multipart, readPage, select, textPlain, urlencoded, type Page } from './html.ts'
import { parseRequest } from './h1.ts'
import { originOf, parseUrl, resolveUrl, sameOrigin, sameSite, serializeUrl, hostHeader, UrlError, type Url } from './url.ts'

export const BROWSER_VERSION = '1.3.0'
/** 2026-01-01T00:00:00Z, the same start as jsrun's virtual clock */
export const DEFAULT_START_MS = 1767225600000
export const USER_AGENT = 'NexoraBrowser/1.0'
/** the Accept a navigation sends (Fetch standard, "navigate": the document destination's default) */
export const NAVIGATION_ACCEPT = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'

export type BrowserAction =
  | { type: 'navigate'; url: string }
  | { type: 'click'; selector: string }
  | { type: 'submit'; selector: string; values?: Record<string, string | boolean | string[]>; button?: string }
  | { type: 'reload' }
  | { type: 'answer'; resend: boolean }
  | { type: 'back' }
  | { type: 'forward' }
  | { type: 'fetch'; url: string; method?: string; headers?: [string, string][]; body?: string; credentials?: 'omit' | 'same-origin' | 'include'; lose?: boolean }
  | { type: 'wait'; ms: number }
  | { type: 'respond'; status: number; headers?: [string, string][]; body?: string }
  | { type: 'raw'; url: string; text: string }

export interface HistoryEntry {
  url: string
  method: string
  body: Uint8Array
  contentType: string | null
  /** the document this entry showed (kept, as the HTML standard keeps a document's state for traversal) */
  status: number
  html: string
  page: Page
}

export interface BrowserOptions {
  sites: Record<string, SiteHandler>
  /** treat cookies without SameSite as Lax (Chrome, Edge); RFC 6265bis leaves the default to the browser */
  laxByDefault?: boolean
  /** hosts the learner plays (Be the system): their requests wait for a `respond` action */
  played?: string[]
}

/** The request a played host is waiting to answer. */
export interface Asking {
  host: string
  method: string
  url: string
  headers: [string, string][]
  body: string
}

const dec = new TextDecoder()
const enc = new TextEncoder()
/** thrown through the cache and redirects when a `lose` fetch's answer is lost on the way back */
class LostAnswer extends Error {}

const isSafe = (m: string) => m === 'GET' || m === 'HEAD' || m === 'OPTIONS' || m === 'TRACE'

export function nexoraBrowser(options: BrowserOptions): Engine & {
  state(): { url: string | null; index: number; history: HistoryEntry[]; pending: string | null; asking: Asking | null; cookies: ReturnType<CookieJar['all']>; cache: ReturnType<HttpCache['entries']>; now: number }
} {
  let log: EventLog = eventLog()
  let jar: CookieJar
  let cache: HttpCache
  let preflights = preflightCache()
  let random: Rng
  let history: HistoryEntry[] = []
  let index = -1
  let pending: 'reload' | null = null
  let tUs = 0
  let latencyMs = 20
  let actionNo = 0
  let record: RunRecord | null = null
  const played = new Set(options.played ?? [])
  // Be the system: the request waiting for the learner, the action still under way, and who to wake when it pauses
  let asking: (Asking & { resolve: (r: HttpResponse) => void }) | null = null
  let flight: Promise<void> | null = null
  // a `lose` fetch: the next answer from a site is lost on the way back
  let losing = false
  let wake: (() => void) | null = null

  const now = () => DEFAULT_START_MS + Math.floor(tUs / 1000)
  const tick = (ms: number) => {
    tUs += Math.round(ms * 1000)
  }
  const emit = (kind: string, data: Record<string, unknown>, rule?: string, causeEvent?: number) =>
    log.emit(kind, data, { t: tUs, ...(rule || causeEvent !== undefined ? { cause: { ...(rule ? { rule } : {}), ...(causeEvent !== undefined ? { event: causeEvent } : {}) } } : {}) })

  function reset(r: RunRecord) {
    record = r
    log = eventLog()
    jar = cookieJar({ laxByDefault: r.knobs.laxByDefault === undefined ? (options.laxByDefault ?? true) : Boolean(r.knobs.laxByDefault) })
    cache = httpCache()
    preflights = preflightCache()
    random = rng(r.seed)
    history = []
    index = -1
    pending = null
    tUs = 0
    latencyMs = typeof r.knobs.latencyMs === 'number' ? r.knobs.latencyMs : 20
    actionNo = 0
    asking = null
    flight = null
    wake = null
    losing = false
  }

  /** a played host: record the question, pause the action, and go on with the learner's answer */
  function learner(host: string, req: HttpRequest): Promise<HttpResponse> {
    const q: Asking = { host, method: req.method, url: req.url, headers: req.headers, body: dec.decode(req.body) }
    emit('role.ask', { role: 'server', ...q })
    return new Promise((resolve) => {
      asking = { ...q, resolve }
      wake?.()
    })
  }

  /** run one action until it is done or a played host is waiting for the learner */
  function drive(a: BrowserAction): Promise<void> {
    if (a.type === 'respond') {
      if (!asking) {
        emit('role.refuse', { action: a.type, reason: 'nothingAsked' })
        return Promise.resolve()
      }
      const status = Number.isInteger(a.status) && a.status >= 100 && a.status <= 599 ? a.status : 0
      if (!status) {
        emit('role.refuse', { action: a.type, reason: 'badStatus', status: a.status }, 'http-status-range')
        return Promise.resolve()
      }
      const headers = a.headers ?? []
      const badName = headers.find(([n]) => !/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(n))
      if (badName) {
        emit('role.refuse', { action: a.type, reason: 'badHeader', name: badName[0] }, 'http-field-name')
        return Promise.resolve()
      }
      const body = a.body ?? ''
      const w = asking
      asking = null
      emit('role.answer', { role: 'server', host: w.host, url: w.url, status, headers, body })
      const done = new Promise<void>((res, rej) => {
        wake = res
        flight?.then(res, rej)
      })
      w.resolve({ status, headers, body: enc.encode(body) })
      return done
    }
    if (asking) {
      emit('role.refuse', { action: a.type, reason: 'answerFirst', url: asking.url })
      return Promise.resolve()
    }
    // `wake` is set before the action starts: a played host can be reached before its first await
    let res!: () => void
    let rej!: (e: unknown) => void
    const paused = new Promise<void>((y, n) => {
      res = y
      rej = n
    })
    wake = res
    const f = act(a).finally(() => {
      if (flight === f) flight = null
    })
    flight = f
    f.then(res, rej)
    return paused
  }

  // ------------------------------------------------------------ the network

  /** one request to the site that owns the URL's host; time passes by the round trip */
  async function network(req: HttpRequest): Promise<HttpResponse> {
    const host = parseUrl(req.url).host
    const site = options.sites[host]
    const byLearner = played.has(host)
    emit('http.send', { method: req.method, url: req.url, headers: req.headers, body: dec.decode(req.body) })
    tick(latencyMs / 2)
    const res: HttpResponse = byLearner ? await learner(host, req) : site ? await site(req) : { status: 502, headers: [['Content-Type', 'text/plain']], body: enc.encode(`no site at ${host}`) }
    tick(latencyMs / 2)
    if (losing && (host in options.sites || byLearner)) {
      // The site did its work and answered; the connection dropped before the answer arrived.
      losing = false
      emit('http.lost', { method: req.method, url: req.url, status: res.status }, 'http-idempotent-methods')
      throw new LostAnswer()
    }
    emit('http.receive', { status: res.status, url: req.url, headers: res.headers, body: dec.decode(res.body), site: Boolean(site) || byLearner, ...(byLearner ? { by: 'learner' } : {}) })
    return res
  }

  interface SendContext {
    /** the page that started the request, or null for the address bar */
    initiator: Url | null
    topLevel: boolean
    /** cookies go with the request: 'include', or same-origin only */
    credentials: 'omit' | 'same-origin' | 'include'
    /** a redirect on the way crossed to another site (RFC 6265bis: the request is then cross-site) */
    crossSiteTainted: boolean
    /** the Fetch request cache mode; a reload uses "no-cache" (HTML: reload navigations) */
    mode?: CacheMode
  }

  /** attach cookies and the usual headers, go through the cache, store cookies from the answer */
  async function send(req: HttpRequest, ctx: SendContext): Promise<HttpResponse> {
    const url = parseUrl(req.url)
    const same = !ctx.crossSiteTainted && (ctx.initiator === null || sameSite(ctx.initiator, url))
    const cookieCtx = { now: now(), sameSite: same, topLevelNavigation: ctx.topLevel, method: req.method }
    const withCookies = ctx.credentials === 'include' || (ctx.credentials === 'same-origin' && (ctx.initiator === null || sameOrigin(ctx.initiator, url)))
    const own = req.headers.filter(([n]) => !FORBIDDEN_REQUEST_HEADERS.has(n.toLowerCase()))
    const headers: [string, string][] = [['Host', hostHeader(url)], ['User-Agent', USER_AGENT]]
    // Accept: the page's own, else the Fetch standard's default (a navigation asks for HTML first; fetch() takes anything)
    if (!own.some(([n]) => n.toLowerCase() === 'accept')) headers.push(['Accept', ctx.topLevel ? NAVIGATION_ACCEPT : '*/*'])
    headers.push(...own)
    // Content-Length: the content's length in bytes, and 0 for a POST or PUT with none (Fetch, "HTTP-network-or-cache fetch"; RFC 9110 §8.6)
    if (req.body.length || req.method === 'POST' || req.method === 'PUT') headers.push(['Content-Length', String(req.body.length)])
    // Origin: on every non-GET/HEAD request, and on cross-origin CORS requests (Fetch: "append a request Origin header")
    const origin = ctx.initiator ? originOf(ctx.initiator) : null
    if (origin && (!isSafe(req.method) || (!ctx.topLevel && !sameOrigin(ctx.initiator!, url)))) headers.push(['Origin', origin])
    let sent: string[] = []
    let left: { name: string; rule: string }[] = []
    if (withCookies) {
      const got = jar.retrieve(url, cookieCtx)
      if (got.header) headers.push(['Cookie', got.header])
      sent = got.sent.map((c) => c.name)
      left = got.left
    }
    const out: HttpRequest = { ...req, headers }
    emit('request.build', { method: req.method, url: req.url, headers, body: dec.decode(req.body), cookies: sent, left, sameSite: same })
    const result = await cache.cachedFetch(out, async (r) => {
      const res = await network(r)
      for (const line of res.headers.filter(([n]) => n.toLowerCase() === 'set-cookie').map(([, v]) => v)) {
        if (!withCookies && ctx.credentials === 'omit') {
          emit('cookie.reject', { name: line.split('=')[0].trim(), line }, 'cookie-credentials-omit')
          continue
        }
        const o = jar.store(line, url, { ...cookieCtx, now: now() })
        if (o.stored) emit('cookie.set', { name: o.cookie.name, value: o.cookie.value, domain: o.cookie.domain, path: o.cookie.path, expires: o.cookie.expires, secure: o.cookie.secure, httpOnly: o.cookie.httpOnly, sameSite: o.cookie.sameSite, replaced: o.replaced }, 'cookie-store')
        else emit('cookie.reject', { name: o.name, line }, o.rule)
      }
      return res
    }, now, ctx.mode ?? 'default')
    const d = result.decision
    if (d.kind === 'hit') emit('cache.hit', { url: req.url, age: d.age }, d.rule)
    else if (d.kind === 'miss') emit('cache.miss', { url: req.url }, d.rule)
    else if (d.kind === 'revalidate') emit('cache.revalidate', { url: req.url, validators: d.validators, outcome: d.outcome }, d.rule)
    else if (d.kind === 'bypass') emit('cache.bypass', { url: req.url }, d.rule)
    if (result.store) emit('cache.store', { url: req.url, stored: result.store.stored }, result.store.rule)
    if (result.background) await result.background
    return result.response
  }

  /** send, then follow redirects as the browser does; each hop is its own request with its own cookies */
  async function sendFollowing(req: HttpRequest, ctx: SendContext): Promise<{ res: HttpResponse; url: string; req: HttpRequest } | { error: string; url: string }> {
    let current = req
    let c = { ...ctx }
    for (let hops = 0; ; hops++) {
      const res = await send(current, c)
      const next = nextRequest(current, res)
      if (next === null) return { res, url: current.url, req: current }
      if ('error' in next) return { error: 'bad-location', url: current.url }
      if (hops >= MAX_REDIRECTS) return { error: 'too-many-redirects', url: current.url }
      emit('redirect.follow', { status: next.hop.status, from: next.hop.from, to: next.hop.to, method: next.hop.method, nextMethod: next.hop.nextMethod }, next.hop.rule)
      if (c.initiator && !sameSite(c.initiator, parseUrl(next.request.url))) c = { ...c, crossSiteTainted: true }
      current = { ...next.request, headers: next.request.headers.filter(([n]) => !['host', 'user-agent', 'cookie', 'origin', 'content-length'].includes(n.toLowerCase())) }
    }
  }

  // ------------------------------------------------------------ navigation

  async function navigateTo(req: HttpRequest, how: string, initiator: Url | null, replace = false, mode: CacheMode = 'default'): Promise<void> {
    emit('nav.start', { url: req.url, method: req.method, how })
    const out = await sendFollowing(req, { initiator, topLevel: true, credentials: 'include', crossSiteTainted: false, mode })
    if ('error' in out) {
      emit('nav.error', { url: out.url, error: out.error }, out.error === 'too-many-redirects' ? 'redirect-limit' : undefined)
      return
    }
    const html = dec.decode(out.res.body)
    const page = readPage(html)
    // after a redirect, the entry is the final request: a 303 after a POST leaves a GET entry (Post/Redirect/Get)
    const last = out.req
    const entry: HistoryEntry = {
      url: out.url,
      method: last.method,
      body: last.body,
      contentType: getField(last.headers, 'content-type'),
      status: out.res.status,
      html,
      page,
    }
    if (replace && index >= 0) history[index] = entry
    else {
      history = history.slice(0, index + 1)
      history.push(entry)
      index = history.length - 1
    }
    emit(replace ? 'history.replace' : 'history.push', { index, url: entry.url, method: entry.method, length: history.length })
    emit('page.load', { url: entry.url, status: entry.status, title: page.title, links: page.links.map((l) => ({ id: l.id, href: l.href, text: l.text })), forms: page.forms.map((f) => ({ id: f.id, action: f.action, method: f.method, enctype: f.enctype, fields: f.controls.filter((x) => x.name).map((x) => x.name) })) })
  }

  const currentUrl = (): Url | null => (index >= 0 ? parseUrl(history[index].url) : null)

  async function act(a: BrowserAction): Promise<void> {
    if (pending && a.type !== 'answer') {
      // a new action dismisses the open question, as closing the dialog would
      emit('reload.answer', { resend: false })
      pending = null
    }
    switch (a.type) {
      case 'navigate': {
        let u: Url
        try {
          u = resolveUrl(a.url, currentUrl() ?? parseUrl('https://nexora.invalid/'))
        } catch (e) {
          if (e instanceof UrlError) {
            emit('nav.error', { url: a.url, error: 'bad-url' })
            return
          }
          throw e
        }
        await navigateTo({ method: 'GET', url: serializeUrl(u), headers: [['Accept', 'text/html']], body: new Uint8Array() }, 'address', null)
        return
      }
      case 'click': {
        const here = history[index]
        const link = here ? select(here.page.links, a.selector, 'a', (l) => l.href) : null
        if (!here || !link) {
          emit('nav.error', { url: here?.url ?? '', error: 'no-such-link' })
          return
        }
        const to = resolveUrl(link.href, parseUrl(here.url))
        await navigateTo({ method: 'GET', url: serializeUrl(to), headers: [['Accept', 'text/html']], body: new Uint8Array() }, 'link', parseUrl(here.url))
        return
      }
      case 'submit': {
        const here = history[index]
        const form = here ? select(here.page.forms, a.selector, 'form') : null
        if (!here || !form) {
          emit('nav.error', { url: here?.url ?? '', error: 'no-such-form' })
          return
        }
        const submitter = a.button ? (form.controls.find((c) => (c.id !== null && `#${c.id}` === a.button) || c.name === a.button) ?? null) : (form.controls.find((c) => c.type === 'submit' || c.type === 'image') ?? null)
        const entries = entryList(form, a.values, submitter)
        const base = parseUrl(here.url)
        // an empty action means the page's own URL (HTML standard)
        const action = resolveUrl(form.action || here.url, base)
        if (form.method === 'GET') {
          const target = serializeUrl({ ...action, query: urlencoded(entries), fragment: null })
          emit('form.submit', { url: target, method: 'GET', enctype: 'application/x-www-form-urlencoded', entries: entries.map((e) => [e.name, e.value]) })
          await navigateTo({ method: 'GET', url: target, headers: [['Accept', 'text/html']], body: new Uint8Array() }, 'form', base)
          return
        }
        let body: Uint8Array
        let type: string
        if (form.enctype === 'multipart/form-data') {
          const b = boundary(random)
          body = multipart(entries, b)
          type = `multipart/form-data; boundary=${b}`
        } else if (form.enctype === 'text/plain') {
          body = enc.encode(textPlain(entries))
          type = 'text/plain'
        } else {
          body = enc.encode(urlencoded(entries))
          type = 'application/x-www-form-urlencoded'
        }
        const target = serializeUrl({ ...action, fragment: null })
        emit('form.submit', { url: target, method: 'POST', enctype: form.enctype, entries: entries.map((e) => [e.name, e.value]) })
        await navigateTo({ method: 'POST', url: target, headers: [['Accept', 'text/html'], ['Content-Type', type]], body }, 'form', base)
        return
      }
      case 'reload': {
        const here = history[index]
        if (!here) return
        if (!isSafe(here.method)) {
          // RFC 9110 §9.2.1: a user agent should not repeat an unsafe request without the user knowing
          pending = 'reload'
          emit('reload.confirm', { url: here.url, method: here.method }, 'http-safe-methods')
          return
        }
        await navigateTo({ method: 'GET', url: here.url, headers: [['Accept', 'text/html']], body: new Uint8Array() }, 'reload', null, true, 'no-cache')
        return
      }
      case 'answer': {
        if (pending !== 'reload') return
        pending = null
        emit('reload.answer', { resend: a.resend })
        const here = history[index]
        if (!a.resend || !here) return
        await navigateTo({ method: here.method, url: here.url, headers: [['Accept', 'text/html'], ...(here.contentType ? ([['Content-Type', here.contentType]] as [string, string][]) : [])], body: here.body }, 'reload', null, true, 'no-cache')
        return
      }
      case 'back':
      case 'forward': {
        const to = a.type === 'back' ? index - 1 : index + 1
        if (to < 0 || to >= history.length) return
        const from = index
        index = to
        // the entry's document is shown again as it was; nothing is sent
        emit('history.traverse', { from, to, url: history[to].url, method: history[to].method })
        return
      }
      case 'wait': {
        tick(a.ms)
        emit('time.advance', { ms: a.ms, now: now() })
        return
      }
      case 'fetch':
        await pageFetch(a)
        return
      case 'raw':
        await rawSend(a)
        return
    }
  }

  /**
   * A request typed by hand and sent as written (the `raw` action). The site's
   * HTTP/1.1 layer reads the text first (h1.ts); a broken message is answered
   * there, before the site's code runs, as a real server's HTTP layer does.
   */
  async function rawSend(a: Extract<BrowserAction, { type: 'raw' }>): Promise<void> {
    const conn = parseUrl(a.url)
    const base = `${conn.scheme}://${hostHeader(conn)}`
    const r = parseRequest(a.text)
    const [method = '', target = ''] = r.parts.start.split(' ')
    const url = /^https?:\/\//i.test(target) ? target : base + (target.startsWith('/') ? target : '/')
    emit('http.send', { method, url, headers: r.parts.fields, body: r.parts.content, start: r.parts.start, raw: a.text })
    tick(latencyMs / 2)
    let res: HttpResponse
    let site = true
    if (!r.ok) {
      const { why, text, promised, got } = r
      emit('http.reject', { url, status: r.status, why, ...(text !== undefined && { text }), ...(promised !== undefined && { promised, got }) }, r.rule)
      // the HTTP layer answers before any site code runs, with no content, and closes the connection (RFC 9112 §9.6)
      res = { status: r.status, headers: [['Content-Length', '0'], ['Connection', 'close']], body: new Uint8Array() }
    } else {
      if (r.request.extra) emit('http.extra', { url, bytes: enc.encode(r.request.extra).length, text: r.request.extra }, 'h1-extra')
      const req: HttpRequest = { method: r.request.method, url, headers: r.request.headers, body: r.request.body }
      const host = conn.host
      const handler = options.sites[host]
      site = Boolean(handler) || played.has(host)
      res = played.has(host) ? await learner(host, req) : handler ? await handler(req) : { status: 502, headers: [['Content-Type', 'text/plain']], body: enc.encode(`no site at ${host}`) }
    }
    tick(latencyMs / 2)
    emit('http.receive', { status: res.status, url, headers: res.headers, body: dec.decode(res.body), site, raw: true })
  }

  /** what page code's fetch() does: same-origin, or CORS with its preflight */
  async function pageFetch(a: Extract<BrowserAction, { type: 'fetch' }>): Promise<void> {
    const here = currentUrl()
    const page = here ?? parseUrl('https://nexora.invalid/')
    const url = resolveUrl(a.url, page)
    const method = (a.method ?? 'GET').toUpperCase()
    const credentials = a.credentials ?? 'same-origin'
    const headers = (a.headers ?? []).filter(([n]) => !FORBIDDEN_REQUEST_HEADERS.has(n.toLowerCase()))
    const body = a.body === undefined ? new Uint8Array() : enc.encode(a.body)
    const target = serializeUrl(url)
    emit('fetch.start', { url: target, method, credentials })
    const cross = !sameOrigin(page, url)
    const corsReq: CorsRequest = { method, url: target, headers, origin: originOf(page), credentials: credentials === 'include' }
    if (cross) {
      const need = needsPreflight(corsReq)
      if (need.needed) {
        if (preflights.covers(corsReq, now())) emit('cors.preflight', { url: target, method, headers: headers.map(([n]) => n.toLowerCase()), cached: true, ok: true }, need.rule)
        else {
          const pre = preflightRequest(corsReq)
          // the preflight never carries cookies (Fetch: "CORS-preflight fetch")
          const res = await send(pre, { initiator: page, topLevel: false, credentials: 'omit', crossSiteTainted: false })
          const check = checkPreflight(res, corsReq)
          emit('cors.preflight', { url: target, method, headers: headers.map(([n]) => n.toLowerCase()), cached: false, ok: check.ok }, check.ok ? need.rule : check.rule)
          if (!check.ok) {
            emit('cors.block', { url: target, stage: 'preflight' }, check.rule)
            emit('fetch.done', { url: target, ok: false, status: 0, headers: [], body: '' })
            return
          }
          preflights.remember(corsReq, check, now())
        }
      }
    }
    losing = Boolean(a.lose)
    let out: Awaited<ReturnType<typeof sendFollowing>>
    try {
      out = await sendFollowing({ method, url: target, headers, body }, { initiator: page, topLevel: false, credentials, crossSiteTainted: false })
    } catch (e) {
      if (!(e instanceof LostAnswer)) throw e
      // fetch() rejects with a network error: page code sees no status and no body
      emit('fetch.fail', { url: target, method, error: 'network' })
      return
    } finally {
      losing = false
    }
    if ('error' in out) {
      emit('fetch.done', { url: target, ok: false, status: 0, headers: [], body: '' })
      return
    }
    if (cross || !sameOrigin(page, parseUrl(out.url))) {
      const check = corsCheck(out.res, originOf(page), credentials === 'include')
      if (!check.ok) {
        emit('cors.block', { url: out.url, stage: 'response' }, check.rule)
        emit('fetch.done', { url: target, ok: false, status: 0, headers: [], body: '' })
        return
      }
      emit('cors.allow', { url: out.url }, check.rule)
      const visible = exposedHeaders(out.res, credentials === 'include')
      emit('fetch.done', { url: out.url, ok: out.res.status >= 200 && out.res.status < 300, status: out.res.status, headers: visible, body: dec.decode(out.res.body) })
      return
    }
    const visible = out.res.headers.filter(([n]) => !['set-cookie', 'set-cookie2'].includes(n.toLowerCase()))
    emit('fetch.done', { url: out.url, ok: out.res.status >= 200 && out.res.status < 300, status: out.res.status, headers: visible, body: dec.decode(out.res.body) })
  }

  // ------------------------------------------------------------ the Engine

  const engine = {
    async start(r: RunRecord) {
      if (r.engine !== 'browser') throw new Error(`nexoraBrowser: a "${r.engine}" record`)
      reset(r)
      for (const a of r.actions) {
        actionNo += 1
        log.beginAction(actionNo)
        await drive(a as BrowserAction)
      }
    },
    async act(a: unknown): Promise<EngineEvent[]> {
      if (!record) throw new Error('nexoraBrowser: start() first')
      const from = log.nextSeq()
      actionNo += 1
      log.beginAction(actionNo)
      record.actions.push(a)
      await drive(a as BrowserAction)
      return log.since(from)
    },
    events: () => log.events(),
    async replay(r: RunRecord) {
      const copy: RunRecord = { ...r, actions: [...r.actions] }
      await engine.start(copy)
      return log.events()
    },
    stop() {
      record = null
    },
    state() {
      return {
        url: index >= 0 ? history[index].url : null,
        index,
        history: history.map((h) => ({ ...h })),
        pending,
        asking: asking ? { host: asking.host, method: asking.method, url: asking.url, headers: asking.headers, body: asking.body } : null,
        cookies: jar ? jar.all(now()) : [],
        cache: cache ? cache.entries() : [],
        now: now(),
      }
    },
  }
  return engine
}

/** The interface ENGINES.md §2 shows: create, then drive it like a browser. */
export const NexoraBrowser = {
  create(options: BrowserOptions & { seed?: number; knobs?: Record<string, string | number | boolean> }) {
    const engine = nexoraBrowser(options)
    const record: RunRecord = { engine: 'browser', engineVersion: BROWSER_VERSION, seed: options.seed ?? 1, inputs: { sites: Object.keys(options.sites).sort() }, knobs: options.knobs ?? {}, actions: [] }
    let started: Promise<void> | null = null
    const ready = () => (started ??= engine.start({ ...record, actions: [] }))
    const run = async (a: BrowserAction) => {
      await ready()
      return engine.act(a)
    }
    return {
      engine,
      record: () => record,
      navigate: (url: string) => run({ type: 'navigate', url }),
      click: (selector: string) => run({ type: 'click', selector }),
      submit: (selector: string, values?: Record<string, string | boolean | string[]>, button?: string) => run({ type: 'submit', selector, ...(values ? { values } : {}), ...(button ? { button } : {}) }),
      reload: (answer?: { resend: boolean }) => (answer ? run({ type: 'reload' }).then(async (ev) => [...ev, ...(await run({ type: 'answer', resend: answer.resend }))]) : run({ type: 'reload' })),
      answer: (resend: boolean) => run({ type: 'answer', resend }),
      back: () => run({ type: 'back' }),
      forward: () => run({ type: 'forward' }),
      fetch: (url: string, init: Omit<Extract<BrowserAction, { type: 'fetch' }>, 'type' | 'url'> = {}) => run({ type: 'fetch', url, ...init }),
      wait: (ms: number) => run({ type: 'wait', ms }),
      respond: (status: number, headers: [string, string][] = [], body = '') => run({ type: 'respond', status, headers, body }),
      raw: (url: string, text: string) => run({ type: 'raw', url, text }),
      state: () => engine.state(),
      events: () => engine.events(),
    }
  },
}
