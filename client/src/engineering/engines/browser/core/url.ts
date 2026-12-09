/*
  URLs, origins and sites for the Browser model (ENGINES.md §2).

  The lessons' sites are http(s) URLs with a host name, so this is the part
  of the WHATWG URL standard they need, done exactly: parsing an absolute
  URL, resolving a reference against a base (RFC 3986 §5.2, which the URL
  standard follows for these URLs, including dot segments), serialising,
  origins (HTML "origin" of a tuple) and sites ("schemeful same-site", RFC
  6265bis §5.2 and HTML).

  The registrable domain needs the Public Suffix List. The model carries the
  suffixes its lessons use (a fixed list below) instead of the whole list; a
  host under another suffix is treated as its own site, which is the safe
  answer (it never makes two different sites look like one).
*/

export interface Url {
  scheme: 'http' | 'https'
  /** lower-case host name (no port) */
  host: string
  /** the port, or null for the scheme's default */
  port: number | null
  /** always starts with '/' */
  path: string
  /** without the '?', or null when there is none */
  query: string | null
  /** without the '#', or null */
  fragment: string | null
}

const DEFAULT_PORT = { http: 80, https: 443 } as const

export class UrlError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TypeError'
  }
}

/** Parses an absolute http(s) URL. */
export function parseUrl(input: string): Url {
  const s = input.trim()
  const m = /^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/.exec(s)
  if (!m) throw new UrlError(`not an absolute URL: ${input}`)
  const scheme = m[1].toLowerCase()
  if (scheme !== 'http' && scheme !== 'https') throw new UrlError(`the model browses http and https only, not ${scheme}:`)
  let authority = m[2]
  const at = authority.lastIndexOf('@')
  if (at >= 0) authority = authority.slice(at + 1)
  const portMatch = /:(\d*)$/.exec(authority)
  let host = portMatch ? authority.slice(0, portMatch.index) : authority
  host = host.toLowerCase()
  if (!host) throw new UrlError(`no host in ${input}`)
  let port: number | null = null
  if (portMatch && portMatch[1] !== '') {
    port = Number(portMatch[1])
    if (port > 65535) throw new UrlError(`port out of range in ${input}`)
    if (port === DEFAULT_PORT[scheme]) port = null
  }
  return { scheme, host, port, path: removeDotSegments(m[3] || '/') || '/', query: m[4] ? m[4].slice(1) : null, fragment: m[5] ? m[5].slice(1) : null }
}

/** RFC 3986 §5.2.4. */
export function removeDotSegments(path: string): string {
  let input = path
  let output = ''
  while (input.length) {
    if (input.startsWith('../')) input = input.slice(3)
    else if (input.startsWith('./')) input = input.slice(2)
    else if (input.startsWith('/./')) input = input.slice(2)
    else if (input === '/.') input = '/'
    else if (input.startsWith('/../')) {
      input = input.slice(3)
      output = output.slice(0, Math.max(0, output.lastIndexOf('/')))
    } else if (input === '/..') {
      input = '/'
      output = output.slice(0, Math.max(0, output.lastIndexOf('/')))
    } else if (input === '.' || input === '..') input = ''
    else {
      const next = input.indexOf('/', input.startsWith('/') ? 1 : 0)
      const seg = next < 0 ? input : input.slice(0, next)
      output += seg
      input = next < 0 ? '' : input.slice(next)
    }
  }
  return output
}

/** Resolves a reference (href, action, Location) against a base URL (RFC 3986 §5.2.2). */
export function resolveUrl(reference: string, base: Url): Url {
  const ref = reference.trim()
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(ref)) return parseUrl(ref)
  if (ref.startsWith('//')) return parseUrl(`${base.scheme}:${ref}`)
  const hashAt = ref.indexOf('#')
  const fragment = hashAt >= 0 ? ref.slice(hashAt + 1) : null
  const noHash = hashAt >= 0 ? ref.slice(0, hashAt) : ref
  const qAt = noHash.indexOf('?')
  const refPath = qAt >= 0 ? noHash.slice(0, qAt) : noHash
  const refQuery = qAt >= 0 ? noHash.slice(qAt + 1) : null
  if (refPath === '') return { ...base, query: refQuery ?? base.query, fragment }
  if (refPath.startsWith('/')) return { ...base, path: removeDotSegments(refPath) || '/', query: refQuery, fragment }
  const dir = base.path.slice(0, base.path.lastIndexOf('/') + 1)
  return { ...base, path: removeDotSegments(dir + refPath) || '/', query: refQuery, fragment }
}

export function serializeUrl(u: Url, { fragment = true } = {}): string {
  return `${u.scheme}://${u.host}${u.port === null ? '' : `:${u.port}`}${u.path}${u.query === null ? '' : `?${u.query}`}${fragment && u.fragment !== null ? `#${u.fragment}` : ''}`
}

/** The request target sent on the wire: path and query. */
export function requestTarget(u: Url): string {
  return `${u.path}${u.query === null ? '' : `?${u.query}`}`
}

/** The Host header's value. */
export function hostHeader(u: Url): string {
  return u.port === null ? u.host : `${u.host}:${u.port}`
}

/** An origin, serialised (HTML "serialization of an origin"): scheme://host[:port]. */
export function originOf(u: Url): string {
  return `${u.scheme}://${hostHeader(u)}`
}

export function sameOrigin(a: Url, b: Url): boolean {
  return originOf(a) === originOf(b)
}

/**
 * Public suffixes the lessons' sites use (from the Public Suffix List,
 * https://publicsuffix.org/list/; "example", "test", "localhost" and
 * "invalid" are special-use names, RFC 6761, treated as suffixes here).
 */
export const PUBLIC_SUFFIXES = new Set(['com', 'org', 'net', 'in', 'co.in', 'org.in', 'ac.in', 'edu', 'io', 'dev', 'app', 'example', 'test', 'invalid', 'localhost', 'github.io', 'pages.dev', 'co.uk'])

const isIp = (host: string) => /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith('[')

/** The registrable domain (eTLD+1), or null for an IP address or a bare suffix. */
export function registrableDomain(host: string): string | null {
  if (isIp(host)) return null
  const labels = host.split('.')
  for (let i = 0; i < labels.length; i++) {
    const rest = labels.slice(i).join('.')
    if (PUBLIC_SUFFIXES.has(rest)) return i === 0 ? null : labels.slice(i - 1).join('.')
  }
  // An unknown suffix: the host is its own site (the safe answer).
  return host
}

/** A site (HTML "obtain a site", schemeful): scheme plus registrable domain (or the host). */
export function siteOf(u: Url): string {
  return `${u.scheme}://${registrableDomain(u.host) ?? u.host}`
}

export function sameSite(a: Url, b: Url): boolean {
  return siteOf(a) === siteOf(b)
}

export const isSecureScheme = (u: Url) => u.scheme === 'https'
