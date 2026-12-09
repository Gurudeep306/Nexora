/*
  Redirects (RFC 9110 §15.4, and the Fetch standard's "HTTP-redirect fetch"):
  which status codes redirect, how the method changes, and when to stop.

  - 301 and 302: a POST becomes a GET (what browsers do, which §15.4.2 and
    §15.4.3 allow); other methods keep theirs.
  - 303: anything but HEAD becomes a GET (§15.4.4).
  - 307 and 308: the method and body are kept (§15.4.8, §15.4.9).
  - The Location is resolved against the request URL; a Location without a
    fragment keeps the request's fragment (RFC 9110 §10.2.2).
  - More than 20 redirects is a network error (Fetch: the redirect count).
  - Going to another origin drops the Authorization header (Fetch).
*/
import type { HttpRequest, HttpResponse } from '../../../contracts.ts'
import { parseUrl, resolveUrl, serializeUrl, sameOrigin, UrlError } from './url.ts'

export const REDIRECT_STATUS = new Set([301, 302, 303, 307, 308])
export const MAX_REDIRECTS = 20

/** headers about a request body, dropped when the body is (Fetch: "request-body-header name") */
const BODY_HEADERS = new Set(['content-encoding', 'content-language', 'content-location', 'content-type'])

export interface RedirectHop {
  from: string
  to: string
  status: number
  method: string
  /** the method of the next request */
  nextMethod: string
  rule: string
}

export type RedirectResult =
  | { ok: true; response: HttpResponse; url: string; hops: RedirectHop[] }
  | { ok: false; error: 'too-many-redirects' | 'redirect-not-allowed' | 'bad-location'; hops: RedirectHop[]; response: HttpResponse; url: string }

/** the next request after a redirect response, or null when the response does not redirect. */
export function nextRequest(req: HttpRequest, res: HttpResponse): { request: HttpRequest; hop: RedirectHop } | { error: 'bad-location' } | null {
  if (!REDIRECT_STATUS.has(res.status)) return null
  const loc = res.headers.find(([n]) => n.toLowerCase() === 'location')?.[1]
  if (loc === undefined) return null
  let to
  try {
    const base = parseUrl(req.url)
    to = resolveUrl(loc, base)
    if (to.fragment === null && base.fragment !== null) to = { ...to, fragment: base.fragment }
  } catch (e) {
    if (e instanceof UrlError) return { error: 'bad-location' }
    throw e
  }
  let method = req.method
  let rule = `redirect-${res.status}`
  let dropBody = false
  if ((res.status === 301 || res.status === 302) && req.method === 'POST') {
    method = 'GET'
    dropBody = true
    rule = 'redirect-post-becomes-get'
  } else if (res.status === 303 && req.method !== 'HEAD' && req.method !== 'GET') {
    method = 'GET'
    dropBody = true
    rule = 'redirect-303-see-other'
  }
  const toUrl = serializeUrl(to)
  const crossOrigin = !sameOrigin(parseUrl(req.url), to)
  const headers = req.headers.filter(([n]) => {
    const k = n.toLowerCase()
    if (dropBody && (BODY_HEADERS.has(k) || k === 'content-length')) return false
    if (crossOrigin && k === 'authorization') return false
    return true
  })
  return {
    request: { method, url: toUrl, headers, body: dropBody ? new Uint8Array() : req.body },
    hop: { from: req.url, to: toUrl, status: res.status, method: req.method, nextMethod: method, rule },
  }
}

/**
  Send `req` and follow its redirects. `send` makes one request (through the
  cache and cookies, in the browser); mode is the Fetch redirect mode.
*/
export async function followRedirects(
  req: HttpRequest,
  send: (r: HttpRequest) => Promise<HttpResponse>,
  { mode = 'follow', max = MAX_REDIRECTS }: { mode?: 'follow' | 'error' | 'manual'; max?: number } = {},
): Promise<RedirectResult> {
  const hops: RedirectHop[] = []
  let current = req
  for (;;) {
    const res = await send(current)
    const next = mode === 'manual' ? null : nextRequest(current, res)
    if (next === null) return { ok: true, response: res, url: current.url, hops }
    if ('error' in next) return { ok: false, error: next.error, hops, response: res, url: current.url }
    if (mode === 'error') return { ok: false, error: 'redirect-not-allowed', hops, response: res, url: current.url }
    if (hops.length >= max) return { ok: false, error: 'too-many-redirects', hops, response: res, url: current.url }
    hops.push(next.hop)
    current = next.request
  }
}
