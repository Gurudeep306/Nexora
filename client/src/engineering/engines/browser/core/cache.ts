/*
  The HTTP cache of the Browser model: a private (browser) cache following
  RFC 9111, with the request cache modes of the Fetch standard
  (https://fetch.spec.whatwg.org/#concept-request-cache-mode).

  Pure and deterministic: the caller passes the time ("now", ms since 1970 on
  the virtual clock) and the network (a SiteHandler-like function); nothing
  reads a real clock. Every decision carries the rule behind it (an id in
  content/engineering/rules.json), so the view can say why a response was
  used from the cache, checked with the server, or fetched again.

  Section numbers are RFC 9111's unless they say otherwise.
*/
import type { HttpRequest, HttpResponse } from '../../../contracts.ts'
import { utcMs, utcParts, validDay } from './time.ts'
import { parseUrl, resolveUrl, sameOrigin, serializeUrl, UrlError } from './url.ts'

export type Headers = [name: string, value: string][]

export type CacheMode = 'default' | 'no-store' | 'reload' | 'no-cache' | 'force-cache' | 'only-if-cached'

export interface CacheEntry {
  url: string
  method: string
  /** the request headers the response's Vary names, as the request carried them */
  requestHeaders: Headers
  status: number
  headers: Headers
  body: Uint8Array
  /** when the request was sent and the response arrived (ms) */
  requestTime: number
  responseTime: number
}

export type CacheDecision =
  | { kind: 'hit'; rule: string; age: number }
  | { kind: 'miss'; rule: string }
  | { kind: 'revalidate'; rule: string; validators: Headers; outcome: 'not-modified' | 'replaced' }
  | { kind: 'bypass'; rule: string }
  | { kind: 'error'; rule: string }

export interface CacheStoreOutcome {
  stored: boolean
  rule: string
}

// ---------------------------------------------------------------- header helpers

export const lower = (s: string) => s.toLowerCase()
export const getAll = (h: Headers, name: string) => h.filter(([n]) => lower(n) === lower(name)).map(([, v]) => v)
/** the field's value: several lines joined with ", " (RFC 9110 §5.3) */
export const getField = (h: Headers, name: string): string | null => {
  const all = getAll(h, name)
  return all.length ? all.join(', ') : null
}
export const has = (h: Headers, name: string) => h.some(([n]) => lower(n) === lower(name))
const without = (h: Headers, names: Set<string>) => h.filter(([n]) => !names.has(lower(n)))

// ---------------------------------------------------------------- dates (RFC 9110 §5.6.7)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function civil(y: number, mo: number, d: number, h: number, mi: number, s: number): number | null {
  if (mo < 0 || mo > 11 || h > 23 || mi > 59 || s > 60 || !validDay(y, mo + 1, d)) return null
  return utcMs(y, mo + 1, d, h, mi, s === 60 ? 59 : s)
}

/**
  An HTTP-date: IMF-fixdate, or the obsolete RFC 850 and asctime forms that a
  recipient must also accept. Anything else is invalid (null). `now` places
  an RFC 850 two-digit year.
*/
export function parseHttpDate(value: string, now = 0): number | null {
  const v = value.trim()
  let m = /^([A-Z][a-z]{2}), (\d{2}) ([A-Z][a-z]{2}) (\d{4}) (\d{2}):(\d{2}):(\d{2}) GMT$/.exec(v)
  if (m) {
    if (!DAYS.includes(m[1])) return null
    return civil(+m[4], MONTHS.indexOf(m[3]), +m[2], +m[5], +m[6], +m[7])
  }
  m = /^([A-Z][a-z]+), (\d{2})-([A-Z][a-z]{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2}) GMT$/.exec(v)
  if (m) {
    if (!LONG_DAYS.includes(m[1])) return null
    // RFC 9110 §5.6.7: a two-digit year that would be more than 50 years in the future is the most recent past year with those digits
    const current = utcParts(now).y
    let y = current - (current % 100) + +m[4]
    if (y > current + 50) y -= 100
    return civil(y, MONTHS.indexOf(m[3]), +m[2], +m[5], +m[6], +m[7])
  }
  m = /^([A-Z][a-z]{2}) ([A-Z][a-z]{2}) ([ \d]\d) (\d{2}):(\d{2}):(\d{2}) (\d{4})$/.exec(v)
  if (m) {
    if (!DAYS.includes(m[1])) return null
    return civil(+m[7], MONTHS.indexOf(m[2]), +m[3].trim(), +m[4], +m[5], +m[6])
  }
  return null
}

export function httpDate(ms: number): string {
  const t = utcParts(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${DAYS[t.weekday]}, ${p(t.d)} ${MONTHS[t.m - 1]} ${t.y} ${p(t.h)}:${p(t.mi)}:${p(t.s)} GMT`
}

// ---------------------------------------------------------------- Cache-Control (§5.2)

export interface Directives {
  /** directive name (lower case) → its values, one per time it appears; null when it has no argument */
  map: Map<string, (string | null)[]>
}

/** Cache-Control: a list of token [ "=" ( token / quoted-string ) ] (§5.2). */
export function parseCacheControl(value: string | null): Directives {
  const map = new Map<string, (string | null)[]>()
  if (value === null) return { map }
  let i = 0
  const s = value
  while (i < s.length) {
    while (i < s.length && /[\s,]/.test(s[i])) i++
    let name = ''
    while (i < s.length && !/[\s,=]/.test(s[i])) name += s[i++]
    while (i < s.length && /[ \t]/.test(s[i])) i++
    let arg: string | null = null
    if (s[i] === '=') {
      i++
      while (i < s.length && /[ \t]/.test(s[i])) i++
      if (s[i] === '"') {
        i++
        arg = ''
        while (i < s.length && s[i] !== '"') {
          if (s[i] === '\\' && i + 1 < s.length) i++
          arg += s[i++]
        }
        i++
      } else {
        arg = ''
        while (i < s.length && !/[\s,]/.test(s[i])) arg += s[i++]
      }
    }
    // skip anything up to the next comma
    while (i < s.length && s[i] !== ',') i++
    if (name) {
      const k = name.toLowerCase()
      map.set(k, [...(map.get(k) ?? []), arg])
    }
  }
  return { map }
}

/**
  delta-seconds (§1.2.2): digits only. A value larger than the cache can hold
  becomes 2147483648; this model holds any value up to 2^53 exactly.
  Invalid → undefined.
*/
function deltaSeconds(arg: string | null | undefined): number | undefined {
  if (arg === null || arg === undefined || !/^\d+$/.test(arg)) return undefined
  const n = Number(arg)
  return Number.isSafeInteger(n) ? n : 2147483648
}

/**
  A directive with a delta-seconds argument. `invalid` when it appears with a
  missing or malformed value, or more than once with different values (§4.2.1:
  caches are encouraged to treat such a response as stale).
*/
function deltaDirective(d: Directives, name: string): { present: boolean; value?: number; invalid: boolean } {
  const vals = d.map.get(name)
  if (!vals) return { present: false, invalid: false }
  const parsed = vals.map(deltaSeconds)
  if (parsed.some((v) => v === undefined)) return { present: true, invalid: true }
  if (new Set(parsed).size > 1) return { present: true, invalid: true }
  return { present: true, value: parsed[0], invalid: false }
}

// ---------------------------------------------------------------- what can be stored (§3)

/** status codes "heuristically cacheable" (RFC 9110 §15.1) */
export const HEURISTIC_STATUS = new Set([200, 203, 204, 206, 300, 301, 308, 404, 405, 410, 414, 501])
/** status codes whose meaning this cache knows (for must-understand, §5.2.2.3); 206 is left out: the model keeps no partial content */
const UNDERSTOOD_STATUS = new Set([200, 203, 204, 300, 301, 302, 303, 307, 308, 404, 405, 410, 414, 501])

/** hop-by-hop and connection-specific fields, never stored or updated (§3.1, RFC 9110 §7.6.1) */
const NOT_STORED = new Set(['connection', 'proxy-connection', 'keep-alive', 'te', 'transfer-encoding', 'upgrade', 'proxy-authenticate', 'proxy-authorization'])
/** fields a 304 never changes on the stored response (§3.2) */
const NOT_UPDATED = new Set([...NOT_STORED, 'content-length', 'content-encoding', 'content-range', 'content-type'])

export function storable(req: HttpRequest, res: HttpResponse): CacheStoreOutcome {
  if (req.method !== 'GET') return { stored: false, rule: 'cache-store-method' }
  // §3: the status must be final; 206 and 304 are never stored here (no partial content in the model)
  if (res.status < 200 || res.status === 206 || res.status === 304 || res.status > 599) return { stored: false, rule: 'cache-store-status' }
  const reqCc = parseCacheControl(getField(req.headers, 'cache-control'))
  const resCc = parseCacheControl(getField(res.headers, 'cache-control'))
  // must-understand (§5.2.2.3): store only a status this cache knows, and then no-store in the response is ignored
  const mustUnderstand = resCc.map.has('must-understand')
  if (mustUnderstand && !UNDERSTOOD_STATUS.has(res.status)) return { stored: false, rule: 'cache-must-understand' }
  if (reqCc.map.has('no-store') || (resCc.map.has('no-store') && !mustUnderstand)) return { stored: false, rule: 'cache-no-store' }
  const explicit =
    getField(res.headers, 'expires') !== null || resCc.map.has('max-age') || resCc.map.has('public') || resCc.map.has('no-cache') || resCc.map.has('must-revalidate')
  if (!explicit && !HEURISTIC_STATUS.has(res.status)) return { stored: false, rule: 'cache-store-no-freshness' }
  return { stored: true, rule: 'cache-store' }
}

// ---------------------------------------------------------------- freshness and age (§4.2)

/** the freshness lifetime in seconds, or 0; `heuristic` when it came from Last-Modified (§4.2.2) */
export function freshnessLifetime(e: Pick<CacheEntry, 'status' | 'headers' | 'responseTime'>): { seconds: number; source: string } {
  const cc = parseCacheControl(getField(e.headers, 'cache-control'))
  const maxAge = deltaDirective(cc, 'max-age')
  if (maxAge.present) return maxAge.invalid ? { seconds: 0, source: 'cache-fresh-invalid' } : { seconds: maxAge.value!, source: 'cache-fresh-max-age' }
  const expiresLines = getAll(e.headers, 'expires')
  if (expiresLines.length) {
    // more than one Expires line, or one that is not an HTTP-date, means already expired (§5.3)
    const expires = expiresLines.length === 1 ? parseHttpDate(expiresLines[0], e.responseTime) : null
    if (expires === null) return { seconds: 0, source: 'cache-fresh-expires-invalid' }
    const date = dateValue(e)
    return { seconds: Math.max(0, Math.floor((expires - date) / 1000)), source: 'cache-fresh-expires' }
  }
  const lm = getField(e.headers, 'last-modified')
  if (lm !== null && (HEURISTIC_STATUS.has(e.status) || cc.map.has('public'))) {
    const t = parseHttpDate(lm, e.responseTime)
    const date = dateValue(e)
    // the 10% rule the RFC suggests (§4.2.2), the one browsers use
    if (t !== null && t < date) return { seconds: Math.floor((date - t) / 10000), source: 'cache-fresh-heuristic' }
  }
  return { seconds: 0, source: 'cache-fresh-none' }
}

function dateValue(e: Pick<CacheEntry, 'headers' | 'responseTime'>): number {
  const d = getAll(e.headers, 'date')
  const t = d.length === 1 ? parseHttpDate(d[0], e.responseTime) : null
  // a response with no valid Date is treated as dated when it arrived (RFC 9110 §6.6.1)
  return t ?? e.responseTime
}

/** the current age in seconds (§4.2.3) */
export function currentAge(e: CacheEntry, now: number): number {
  const ageLines = getAll(e.headers, 'age')
  // Age is a single delta-seconds (§5.1); with several values the first one counts, and a
  // value that is not a non-negative integer is ignored, as browsers do (cache-tests "age-parse")
  const first = ageLines.length ? ageLines[0].split(',')[0].trim() : ''
  const ageValue = /^\d+$/.test(first) ? (deltaSeconds(first) ?? 0) : 0
  const apparentAge = Math.max(0, (e.responseTime - dateValue(e)) / 1000)
  const responseDelay = (e.responseTime - e.requestTime) / 1000
  const correctedAgeValue = ageValue + responseDelay
  const correctedInitialAge = Math.max(apparentAge, correctedAgeValue)
  const residentTime = (now - e.responseTime) / 1000
  return correctedInitialAge + residentTime
}

// ---------------------------------------------------------------- Vary (§4.1)

const normalise = (v: string | null) => (v === null ? null : v.split(',').map((x) => x.trim()).filter(Boolean).join(','))

export function varyMatches(e: CacheEntry, req: HttpRequest): boolean {
  const vary = getField(e.headers, 'vary')
  if (vary === null) return true
  const names = vary.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
  if (names.includes('*')) return false
  return names.every((n) => normalise(getField(e.requestHeaders, n)) === normalise(getField(req.headers, n)))
}

// ---------------------------------------------------------------- the cache

const CONDITIONAL = ['if-modified-since', 'if-none-match', 'if-unmodified-since', 'if-match', 'if-range']

export interface CacheOptions {
  /** entries kept; the least recently used goes first */
  maxEntries: number
}

export type Network = (req: HttpRequest) => Promise<HttpResponse>

export interface CachedFetchResult {
  response: HttpResponse
  decision: CacheDecision
  /** what was sent to the network, if anything */
  sent: HttpRequest | null
  store: CacheStoreOutcome | null
  /** a check that goes on after the response was given (stale-while-revalidate) */
  background?: Promise<void>
}

export function httpCache(options: Partial<CacheOptions> = {}) {
  const opts: CacheOptions = { maxEntries: 500, ...options }
  let entries: CacheEntry[] = []

  const keyOf = (url: string) => serializeUrl(parseUrl(url), { fragment: false })

  function find(req: HttpRequest): CacheEntry | undefined {
    const key = keyOf(req.url)
    // the most recently stored response that matches (§4.1)
    for (let i = entries.length - 1; i >= 0; i--) {
      const e = entries[i]
      if (e.url === key && varyMatches(e, req)) return e
    }
    return undefined
  }

  function put(req: HttpRequest, res: HttpResponse, requestTime: number, responseTime: number) {
    const key = keyOf(req.url)
    const vary = getField(res.headers, 'vary')
    const names = vary ? vary.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean) : []
    const entry: CacheEntry = {
      url: key,
      method: 'GET',
      requestHeaders: req.headers.filter(([n]) => names.includes(lower(n))),
      status: res.status,
      // fields listed in Connection belong to that connection only (§3.1)
      headers: without(res.headers, new Set([...NOT_STORED, ...(getField(res.headers, 'connection') ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)])),
      body: res.body,
      requestTime,
      responseTime,
    }
    // a new response replaces the stored ones it would be chosen over
    entries = entries.filter((e) => !(e.url === key && sameVariant(e, entry)))
    entries.push(entry)
    if (entries.length > opts.maxEntries) entries = entries.slice(entries.length - opts.maxEntries)
  }

  function sameVariant(a: CacheEntry, b: CacheEntry) {
    const va = getField(a.headers, 'vary')
    const vb = getField(b.headers, 'vary')
    if (normalise(va) !== normalise(vb)) return true
    if (!vb) return true
    const names = vb.split(',').map((x) => x.trim().toLowerCase())
    return names.every((n) => normalise(getField(a.requestHeaders, n)) === normalise(getField(b.requestHeaders, n)))
  }

  /** invalidate after an unsafe method (§4.4) */
  function invalidate(req: HttpRequest, res: HttpResponse): boolean {
    if (['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(req.method)) return false
    if (res.status < 200 || res.status >= 400) return false
    const targets = new Set([keyOf(req.url)])
    // Location and Content-Location count only on the same origin (§4.4)
    const base = parseUrl(req.url)
    for (const name of ['location', 'content-location']) {
      const v = getField(res.headers, name)
      if (v === null) continue
      try {
        const u = resolveUrl(v, base)
        if (sameOrigin(u, base)) targets.add(keyOf(serializeUrl(u)))
      } catch (e) {
        // an unusable reference invalidates nothing
        if (!(e instanceof UrlError)) throw e
      }
    }
    const before = entries.length
    entries = entries.filter((e) => !targets.has(e.url))
    return entries.length !== before
  }

  /** the response the cache gives for a stored entry: the stored one, with Age (§5.1) */
  function served(e: CacheEntry, now: number, method: string, omit: string[] = []): HttpResponse {
    const age = Math.floor(currentAge(e, now))
    return { status: e.status, headers: [...without(e.headers, new Set(['age', ...omit])), ['Age', String(age)]], body: method === 'HEAD' ? new Uint8Array() : e.body }
  }

  /**
    One request through the cache: the request cache mode (Fetch standard),
    then the request's own Cache-Control, then the stored response's freshness.
  */
  let net: Network = async () => {
    throw new Error('no network')
  }
  let clockNow: () => number = () => 0

  async function cachedFetch(reqIn: HttpRequest, network: Network, clock: () => number, modeIn: CacheMode = 'default'): Promise<CachedFetchResult> {
    net = network
    clockNow = clock
    let mode = modeIn
    const req: HttpRequest = { ...reqIn, headers: [...reqIn.headers] }
    // Fetch, "HTTP-network-or-cache fetch": a request that is already conditional is not answered from the cache
    if (mode === 'default' && req.headers.some(([n]) => CONDITIONAL.includes(lower(n)))) mode = 'no-store'
    // Fetch adds these so caches along the way behave the same
    if ((mode === 'no-store' || mode === 'reload') && !has(req.headers, 'cache-control')) req.headers.push(['Cache-Control', 'no-cache'])
    if ((mode === 'no-store' || mode === 'reload') && !has(req.headers, 'pragma')) req.headers.push(['Pragma', 'no-cache'])
    if (mode === 'no-cache' && !has(req.headers, 'cache-control')) req.headers.push(['Cache-Control', 'max-age=0'])

    const go = async (r: HttpRequest) => {
      const requestTime = clock()
      const res = await network(r)
      return { res, requestTime, responseTime: clock() }
    }
    const storeIfAllowed = (r: HttpRequest, res: HttpResponse, requestTime: number, responseTime: number): CacheStoreOutcome => {
      if (mode === 'no-store') return { stored: false, rule: 'cache-mode-no-store' }
      const s = storable(r, res)
      if (s.stored) put(r, res, requestTime, responseTime)
      return s
    }

    const method = req.method
    const usesCache = method === 'GET' || method === 'HEAD'
    if (!usesCache || mode === 'no-store' || mode === 'reload') {
      const { res, requestTime, responseTime } = await go(req)
      const s = usesCache && method === 'GET' ? storeIfAllowed(req, res, requestTime, responseTime) : null
      if (!usesCache) invalidate(req, res)
      return { response: res, decision: { kind: 'bypass', rule: !usesCache ? 'cache-unsafe-method' : `cache-mode-${mode}` }, sent: req, store: s }
    }

    const now = clock()
    const lookupReq = method === 'HEAD' ? { ...req, method: 'GET' } : req
    const entry = find(lookupReq)
    const reqCc = parseCacheControl(getField(req.headers, 'cache-control'))
    // Pragma: no-cache counts only when the request has no Cache-Control (§5.4)
    const pragmaNoCache = !has(req.headers, 'cache-control') && /(^|,)\s*no-cache\s*(,|$)/i.test(getField(req.headers, 'pragma') ?? '')

    if (!entry) {
      if (mode === 'only-if-cached' || reqCc.map.has('only-if-cached')) return { response: { status: 504, headers: [], body: new Uint8Array() }, decision: { kind: 'error', rule: 'cache-only-if-cached' }, sent: null, store: null }
      const { res, requestTime, responseTime } = await go(req)
      const s = method === 'GET' ? storeIfAllowed(req, res, requestTime, responseTime) : null
      return { response: res, decision: { kind: 'miss', rule: 'cache-miss-nothing-stored' }, sent: req, store: s }
    }

    const life = freshnessLifetime(entry)
    const age = currentAge(entry, now)
    const resCc = parseCacheControl(getField(entry.headers, 'cache-control'))
    let fresh = life.seconds > age
    let rule = fresh ? life.source : 'cache-stale'
    let mustValidate = false
    // no-cache with field names (§5.2.2.4): the response may be reused without asking, but never with those fields
    const noCache = resCc.map.get('no-cache')
    const omit = noCache && noCache.every((v) => v !== null) ? noCache.flatMap((v) => v!.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)) : []

    if (mode === 'force-cache' || mode === 'only-if-cached') {
      return { response: served(entry, now, method), decision: { kind: 'hit', rule: `cache-mode-${mode}`, age: Math.floor(age) }, sent: null, store: null }
    }
    if (resCc.map.has('no-cache') && !omit.length) {
      mustValidate = true
      rule = 'cache-response-no-cache'
    } else if (reqCc.map.has('no-cache') || pragmaNoCache || mode === 'no-cache') {
      mustValidate = true
      rule = 'cache-request-no-cache'
    } else {
      const maxAge = deltaDirective(reqCc, 'max-age')
      if (maxAge.present && !maxAge.invalid && age > maxAge.value!) {
        fresh = false
        rule = 'cache-request-max-age'
      }
      const minFresh = deltaDirective(reqCc, 'min-fresh')
      if (fresh && minFresh.present && !minFresh.invalid && life.seconds - age < minFresh.value!) {
        fresh = false
        rule = 'cache-request-min-fresh'
      }
      if (!fresh && rule === 'cache-stale' && reqCc.map.has('max-stale') && !resCc.map.has('must-revalidate')) {
        const ms = deltaDirective(reqCc, 'max-stale')
        if (!ms.present || ms.invalid || ms.value === undefined || age - life.seconds <= ms.value) {
          return { response: served(entry, now, method), decision: { kind: 'hit', rule: 'cache-request-max-stale', age: Math.floor(age) }, sent: null, store: null }
        }
      }
    }

    if (fresh && !mustValidate) {
      return { response: served(entry, now, method, omit), decision: { kind: 'hit', rule: omit.length ? 'cache-response-no-cache-fields' : rule, age: Math.floor(age) }, sent: null, store: null }
    }
    if (reqCc.map.has('only-if-cached')) return { response: { status: 504, headers: [], body: new Uint8Array() }, decision: { kind: 'error', rule: 'cache-only-if-cached' }, sent: null, store: null }

    // stale-while-revalidate (RFC 5861 §3): inside the window, the stale response is used now and checked in the background
    const swr = deltaDirective(resCc, 'stale-while-revalidate')
    if (!mustValidate && rule === 'cache-stale' && swr.present && !swr.invalid && age - life.seconds <= swr.value!) {
      const out = served(entry, now, method)
      const background = validate(entry, { ...req, method: 'GET' }, 'GET', 'cache-stale-while-revalidate').then(() => undefined)
      return { response: out, decision: { kind: 'hit', rule: 'cache-stale-while-revalidate', age: Math.floor(age) }, sent: null, store: null, background }
    }
    return validate(entry, req, method, rule)
  }

  /** validate (§4.3.1): ask the server whether the stored response is still good */
  async function validate(entry: CacheEntry, req: HttpRequest, method: string, rule: string): Promise<CachedFetchResult> {
    const go = async (r: HttpRequest) => {
      const requestTime = clockNow()
      const res = await net(r)
      return { res, requestTime, responseTime: clockNow() }
    }
    const storeIfAllowed = (r: HttpRequest, res: HttpResponse, requestTime: number, responseTime: number): CacheStoreOutcome => {
      const s = storable(r, res)
      if (s.stored) put(r, res, requestTime, responseTime)
      return s
    }
    const clock = clockNow
    const validators: Headers = []
    const etag = getField(entry.headers, 'etag')
    const lm = getField(entry.headers, 'last-modified')
    if (etag !== null) validators.push(['If-None-Match', etag])
    if (lm !== null) validators.push(['If-Modified-Since', lm])
    if (!validators.length) {
      const { res, requestTime, responseTime } = await go(req)
      const s = method === 'GET' ? storeIfAllowed(req, res, requestTime, responseTime) : null
      return { response: res, decision: { kind: 'miss', rule }, sent: req, store: s }
    }
    const conditional: HttpRequest = { ...req, method: 'GET', headers: [...req.headers, ...validators] }
    const { res, requestTime, responseTime } = await go(conditional)
    if (res.status === 304) {
      // freshen the stored response with the 304's fields (§4.3.4)
      const names = new Set(res.headers.map(([n]) => lower(n)).filter((n) => !NOT_UPDATED.has(n)))
      entry.headers = [...entry.headers.filter(([n]) => !names.has(lower(n))), ...res.headers.filter(([n]) => names.has(lower(n)))]
      entry.requestTime = requestTime
      entry.responseTime = responseTime
      const now2 = clock()
      const out = served(entry, now2, method)
      // the stored response is served again; if the 304 made it unstorable, it is forgotten after this use
      if (parseCacheControl(getField(entry.headers, 'cache-control')).map.has('no-store')) entries = entries.filter((e) => e !== entry)
      return { response: out, decision: { kind: 'revalidate', rule, validators, outcome: 'not-modified' }, sent: conditional, store: null }
    }
    const s = storeIfAllowed(conditional, res, requestTime, responseTime)
    return { response: method === 'HEAD' ? { ...res, body: new Uint8Array() } : res, decision: { kind: 'revalidate', rule, validators, outcome: 'replaced' }, sent: conditional, store: s }
  }

  return {
    cachedFetch,
    entries: () => entries.map((e) => ({ ...e })),
    clear: () => {
      entries = []
    },
  }
}

export type HttpCache = ReturnType<typeof httpCache>
