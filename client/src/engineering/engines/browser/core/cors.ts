/*
  Origins and CORS, as the Fetch standard defines them
  (https://fetch.spec.whatwg.org/): which requests need a preflight, the
  preflight request itself, the checks on its answer and on the real
  response, the preflight cache, and which response headers a page may read.

  Every refusal names its rule (content/engineering/rules.json).
*/
import type { HttpRequest, HttpResponse } from '../../../contracts.ts'

type Headers = [name: string, value: string][]
const lower = (s: string) => s.toLowerCase()
const field = (h: Headers, name: string): string | null => {
  const all = h.filter(([n]) => lower(n) === lower(name)).map(([, v]) => v)
  return all.length ? all.join(', ') : null
}

export const SAFELISTED_METHODS = new Set(['GET', 'HEAD', 'POST'])

/** "CORS-unsafe request-header byte" */
const unsafeByte = (c: number) => (c < 0x20 && c !== 0x09) || [0x22, 0x28, 0x29, 0x3a, 0x3c, 0x3e, 0x3f, 0x40, 0x5b, 0x5c, 0x5d, 0x7b, 0x7d, 0x7f].includes(c)
const hasUnsafeByte = (v: string) => [...v].some((ch) => unsafeByte(ch.charCodeAt(0)))

/** the essence of a MIME type: type/subtype, lower case, without parameters */
export const mimeEssence = (v: string) => v.split(';')[0].trim().toLowerCase()

/** "CORS-safelisted request-header" */
export function safelistedRequestHeader(name: string, value: string): boolean {
  if (value.length > 128) return false
  const n = lower(name)
  if (n === 'accept') return !hasUnsafeByte(value)
  if (n === 'accept-language' || n === 'content-language') return /^[0-9A-Za-z *,\-.;=]*$/.test(value)
  if (n === 'content-type') {
    if (hasUnsafeByte(value)) return false
    return ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'].includes(mimeEssence(value))
  }
  if (n === 'range') return /^bytes=\d+-\d*$/.test(value)
  return false
}

/** headers the browser sets itself; a page's own value for them is never sent (Fetch: "forbidden request-header") */
export const FORBIDDEN_REQUEST_HEADERS = new Set([
  'accept-charset', 'accept-encoding', 'access-control-request-headers', 'access-control-request-method', 'connection', 'content-length',
  'cookie', 'cookie2', 'date', 'dnt', 'expect', 'host', 'keep-alive', 'origin', 'referer', 'set-cookie', 'te', 'trailer',
  'transfer-encoding', 'upgrade', 'via',
])

/** "CORS-unsafe request-header names": the page's headers a preflight must ask about, sorted, lower case */
export function unsafeHeaderNames(headers: Headers): string[] {
  const unsafe = new Set<string>()
  let safelistedBytes = 0
  for (const [n, v] of headers) {
    if (safelistedRequestHeader(n, v)) safelistedBytes += n.length + v.length
    else unsafe.add(lower(n))
  }
  // more than 1,024 bytes of safelisted headers makes them all unsafe
  if (safelistedBytes > 1024) for (const [n, v] of headers) if (safelistedRequestHeader(n, v)) unsafe.add(lower(n))
  return [...unsafe].sort()
}

export interface CorsRequest {
  method: string
  url: string
  /** the page's own headers (not the ones the browser adds) */
  headers: Headers
  origin: string
  /** "include": cookies go with a cross-origin request */
  credentials: boolean
}

/** does this cross-origin request need a preflight? (Fetch: the "CORS-preflight flag") */
export function needsPreflight(req: CorsRequest): { needed: boolean; rule: string } {
  if (!SAFELISTED_METHODS.has(req.method)) return { needed: true, rule: 'cors-preflight-method' }
  if (unsafeHeaderNames(req.headers).length) return { needed: true, rule: 'cors-preflight-headers' }
  return { needed: false, rule: 'cors-simple-request' }
}

/** the OPTIONS request the browser sends first */
export function preflightRequest(req: CorsRequest): HttpRequest {
  const names = unsafeHeaderNames(req.headers)
  return {
    method: 'OPTIONS',
    url: req.url,
    headers: [
      ['Accept', '*/*'],
      ['Origin', req.origin],
      ['Access-Control-Request-Method', req.method],
      ...(names.length ? ([['Access-Control-Request-Headers', names.join(',')]] as Headers) : []),
    ],
    body: new Uint8Array(),
  }
}

export type CorsCheck = { ok: true; rule: string } | { ok: false; rule: string; detail?: string }

/** "CORS check": may the page see this response? */
export function corsCheck(res: HttpResponse, origin: string, credentials: boolean): CorsCheck {
  const acao = field(res.headers, 'access-control-allow-origin')
  if (acao === null) return { ok: false, rule: 'cors-no-allow-origin' }
  if (acao === '*' && !credentials) return { ok: true, rule: 'cors-allow-any-origin' }
  if (acao === '*') return { ok: false, rule: 'cors-wildcard-with-credentials' }
  if (acao !== origin) return { ok: false, rule: 'cors-origin-mismatch', detail: acao }
  if (!credentials) return { ok: true, rule: 'cors-allow-origin' }
  if (field(res.headers, 'access-control-allow-credentials') !== 'true') return { ok: false, rule: 'cors-credentials-not-allowed' }
  return { ok: true, rule: 'cors-allow-credentials' }
}

/** split a comma list of tokens; null when one item is not a token (Fetch: "extracting header list values") */
function tokens(v: string | null): string[] | null {
  if (v === null) return []
  const items = v.split(',').map((x) => x.trim()).filter((x) => x !== '')
  return items.every((x) => /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(x)) ? items : null
}

export interface PreflightResult {
  ok: boolean
  rule: string
  /** what the browser may remember (Fetch: the CORS-preflight cache) */
  maxAge: number
  methods: string[]
  headers: string[]
}

/** "CORS-preflight fetch", steps after the response arrives */
export function checkPreflight(res: HttpResponse, req: CorsRequest): PreflightResult {
  const fail = (rule: string): PreflightResult => ({ ok: false, rule, maxAge: 0, methods: [], headers: [] })
  if (res.status < 200 || res.status > 299) return fail('cors-preflight-status')
  const access = corsCheck(res, req.origin, req.credentials)
  if (!access.ok) return fail(access.rule)
  const methods = tokens(field(res.headers, 'access-control-allow-methods'))
  const headerNames = tokens(field(res.headers, 'access-control-allow-headers'))
  if (methods === null || headerNames === null) return fail('cors-preflight-malformed')
  // with no Allow-Methods, only the method asked for is allowed (when it is safelisted)
  const allowedMethods = methods.length === 0 ? [req.method] : methods
  const anyMethod = allowedMethods.includes('*') && !req.credentials
  if (!SAFELISTED_METHODS.has(req.method) && !anyMethod && !allowedMethods.includes(req.method)) return fail('cors-preflight-method-not-allowed')
  const anyHeader = headerNames.includes('*') && !req.credentials
  const allowed = new Set(headerNames.map(lower))
  for (const name of unsafeHeaderNames(req.headers)) {
    // the wildcard never covers Authorization
    if (allowed.has(name)) continue
    if (anyHeader && name !== 'authorization') continue
    return fail('cors-preflight-header-not-allowed')
  }
  const ma = field(res.headers, 'access-control-max-age')
  const maxAge = ma !== null && /^\d+$/.test(ma.trim()) ? Number(ma.trim()) : 5
  return { ok: true, rule: 'cors-preflight-ok', maxAge, methods: allowedMethods, headers: [...allowed] }
}

/** response headers a page may always read (Fetch: "CORS-safelisted response-header name") */
const SAFELISTED_RESPONSE = new Set(['cache-control', 'content-language', 'content-length', 'content-type', 'expires', 'last-modified', 'pragma'])

/** the headers a cross-origin page may read from a response that passed the CORS check */
export function exposedHeaders(res: HttpResponse, credentials: boolean): Headers {
  const list = tokens(field(res.headers, 'access-control-expose-headers')) ?? []
  const expose = new Set(list.map(lower))
  const any = expose.has('*') && !credentials
  return res.headers.filter(([n]) => {
    const k = lower(n)
    if (k === 'set-cookie' || k === 'set-cookie2') return false
    return SAFELISTED_RESPONSE.has(k) || expose.has(k) || any
  })
}

/** The CORS-preflight cache: entries per (origin, url, credentials), each valid for its max-age. */
export function preflightCache() {
  type Entry = { key: string; method?: string; header?: string; until: number }
  let entries: Entry[] = []
  const keyOf = (r: CorsRequest) => `${r.origin} ${r.url} ${r.credentials}`
  return {
    /** does a remembered preflight already cover this request? */
    covers(r: CorsRequest, now: number): boolean {
      entries = entries.filter((e) => e.until > now)
      const k = keyOf(r)
      const has = (pred: (e: Entry) => boolean) => entries.some((e) => e.key === k && pred(e))
      const methodOk = SAFELISTED_METHODS.has(r.method) || has((e) => e.method === r.method || (e.method === '*' && !r.credentials))
      const headersOk = unsafeHeaderNames(r.headers).every((n) => has((e) => e.header === n || (e.header === '*' && !r.credentials && n !== 'authorization')))
      return methodOk && headersOk
    },
    remember(r: CorsRequest, p: PreflightResult, now: number) {
      if (!p.ok || p.maxAge <= 0) return
      const k = keyOf(r)
      const until = now + p.maxAge * 1000
      for (const m of p.methods) entries = [...entries.filter((e) => !(e.key === k && e.method === m)), { key: k, method: m, until }]
      for (const h of p.headers) entries = [...entries.filter((e) => !(e.key === k && e.header === h)), { key: k, header: h, until }]
    },
    clear() {
      entries = []
    },
  }
}
