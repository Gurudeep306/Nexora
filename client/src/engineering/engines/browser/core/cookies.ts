/*
  The cookie jar of the Browser model: RFC 6265 as updated by RFC 6265bis
  (draft-ietf-httpbis-rfc6265bis), its algorithms followed step by step:
  "Dates", "Domain Matching", "Paths and Path-Match", "The Set-Cookie
  Header Field", "Storage Model" and "Retrieval Algorithm" (named, not
  numbered: the draft's numbering moves between versions). Every decision
  returns the rule behind it (an id in content/engineering/rules.json, each
  with its source), so the view can say why a cookie was stored, refused,
  attached or left out.

  One point is left to user agents by the specification and differs between
  browsers: how a cookie with no SameSite attribute is treated in cross-site
  requests. The model makes it a setting (`laxByDefault`), and the
  differential suite records what each real browser does.
*/
import { isSecureScheme, registrableDomain, type Url } from './url.ts'

export type SameSite = 'Strict' | 'Lax' | 'None' | 'Default'

export interface Cookie {
  name: string
  value: string
  domain: string
  path: string
  /** ms since 1970 on the virtual clock; null for a session cookie */
  expires: number | null
  hostOnly: boolean
  secure: boolean
  httpOnly: boolean
  sameSite: SameSite
  creation: number
  lastAccess: number
}

export interface CookieContext {
  /** ms since 1970 */
  now: number
  /** the request is same-site with the document (or the top-level site) that made it */
  sameSite: boolean
  /** the request navigates the top-level browsing context */
  topLevelNavigation: boolean
  /** the request method (for Lax: only safe methods carry Lax cookies across sites) */
  method: string
}

export type StoreOutcome = { stored: true; cookie: Cookie; replaced: boolean } | { stored: false; name: string; rule: string }

// ---------------------------------------------------------------- dates

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const isDelimiter = (c: number) => c === 0x09 || (c >= 0x20 && c <= 0x2f) || (c >= 0x3b && c <= 0x40) || (c >= 0x5b && c <= 0x60) || (c >= 0x7b && c <= 0x7e)

/** RFC 6265bis the cookie-date algorithm. Returns ms since 1970 (UTC), or null when it fails. */
export function parseCookieDate(s: string): number | null {
  const tokens: string[] = []
  let cur = ''
  for (let i = 0; i < s.length; i++) {
    if (isDelimiter(s.charCodeAt(i))) {
      if (cur) tokens.push(cur)
      cur = ''
    } else cur += s[i]
  }
  if (cur) tokens.push(cur)
  let time: number[] | null = null
  let day: number | null = null
  let month: number | null = null
  let year: number | null = null
  for (const t of tokens) {
    if (!time) {
      const m = /^(\d{1,2}):(\d{1,2}):(\d{1,2})(?:[^\d].*)?$/.exec(t)
      if (m) {
        time = [Number(m[1]), Number(m[2]), Number(m[3])]
        continue
      }
    }
    if (day === null) {
      const m = /^(\d{1,2})(?:[^\d].*)?$/.exec(t)
      if (m) {
        day = Number(m[1])
        continue
      }
    }
    if (month === null) {
      const i = MONTHS.indexOf(t.slice(0, 3).toLowerCase())
      if (i >= 0 && t.length >= 3) {
        month = i
        continue
      }
    }
    if (year === null) {
      const m = /^(\d{2,4})(?:[^\d].*)?$/.exec(t)
      if (m) {
        year = Number(m[1])
        continue
      }
    }
  }
  if (year !== null && year >= 70 && year <= 99) year += 1900
  if (year !== null && year >= 0 && year <= 69) year += 2000
  if (!time || day === null || month === null || year === null) return null
  if (day < 1 || day > 31 || year < 1601 || time[0] > 23 || time[1] > 59 || time[2] > 59) return null
  const ms = utcMs(year, month, day, time[0], time[1], time[2])
  // a day that does not exist in that month ("31 Feb") fails
  if (dayOfMonth(ms) !== day) return null
  return ms
}

/** Days from 1970-01-01 to a civil date (proleptic Gregorian), by Howard Hinnant's days_from_civil; integer only. */
function daysFromCivil(y: number, m: number, d: number): number {
  const yy = m <= 2 ? y - 1 : y
  const era = Math.floor(yy / 400)
  const yoe = yy - era * 400
  const mp = (m + 9) % 12
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy
  return era * 146097 + doe - 719468
}

function utcMs(year: number, month0: number, day: number, h: number, mi: number, s: number): number {
  return (daysFromCivil(year, month0 + 1, day) * 86400 + h * 3600 + mi * 60 + s) * 1000
}

function dayOfMonth(ms: number): number {
  const z = Math.floor(ms / 86400000) + 719468
  const era = Math.floor(z / 146097)
  const doe = z - era * 146097
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365)
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100))
  const mp = Math.floor((5 * doy + 2) / 153)
  return doy - Math.floor((153 * mp + 2) / 5) + 1
}

// ---------------------------------------------------------------- , 

/** the string domain-matches the domain string. */
export function domainMatch(host: string, domain: string): boolean {
  if (host === domain) return true
  return host.endsWith(`.${domain}`) && !/^\d+\.\d+\.\d+\.\d+$/.test(host)
}

/** the default path of a request path. */
export function defaultPath(path: string): string {
  if (!path.startsWith('/')) return '/'
  const last = path.lastIndexOf('/')
  return last <= 0 ? '/' : path.slice(0, last)
}

/** the request path path-matches the cookie path. */
export function pathMatch(requestPath: string, cookiePath: string): boolean {
  if (requestPath === cookiePath) return true
  if (!requestPath.startsWith(cookiePath)) return false
  return cookiePath.endsWith('/') || requestPath[cookiePath.length] === '/'
}

// ---------------------------------------------------------------- parsing

export interface ParsedSetCookie {
  name: string
  value: string
  attributes: { name: string; value: string }[]
}

const WSP = /^[ \t]+|[ \t]+$/g
/** a control character other than tab (%x00-08 / %x0A-1F / %x7F) */
const hasBadControl = (s: string) => {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    if ((c < 0x20 && c !== 0x09) || c === 0x7f) return true
  }
  return false
}

/** steps 1–5: name, value and the attribute list, or null when the line is ignored entirely. */
export function parseSetCookie(line: string): ParsedSetCookie | null {
  if (hasBadControl(line)) return null
  const semi = line.indexOf(';')
  const pair = semi < 0 ? line : line.slice(0, semi)
  const rest = semi < 0 ? '' : line.slice(semi)
  const eq = pair.indexOf('=')
  let name = eq < 0 ? '' : pair.slice(0, eq)
  let value = eq < 0 ? pair : pair.slice(eq + 1)
  name = name.replace(WSP, '')
  value = value.replace(WSP, '')
  if (name.length + value.length > 4096) return null
  const attributes: { name: string; value: string }[] = []
  for (const part of rest.split(';').slice(1)) {
    const aeq = part.indexOf('=')
    const an = (aeq < 0 ? part : part.slice(0, aeq)).replace(WSP, '')
    const av = (aeq < 0 ? '' : part.slice(aeq + 1)).replace(WSP, '')
    if (av.length > 1024) continue
    attributes.push({ name: an, value: av })
  }
  return { name, value, attributes }
}

// ---------------------------------------------------------------- the jar

export interface JarOptions {
  /** treat cookies without SameSite as Lax in cross-site requests (RFC 6265bis leaves "Default" to the user agent) */
  laxByDefault: boolean
  /** cookies kept per registrable domain (RFC 6265bis §6.1 asks for at least 50) */
  perDomain: number
  total: number
}

const EARLIEST = -8640000000000000

export function cookieJar(options: Partial<JarOptions> = {}) {
  const opts: JarOptions = { laxByDefault: true, perDomain: 50, total: 3000, ...options }
  let cookies: Cookie[] = []

  const purgeExpired = (now: number) => {
    cookies = cookies.filter((c) => c.expires === null || c.expires > now)
  }

  /** receive one Set-Cookie line from a response to `url`. */
  function store(line: string, url: Url, ctx: CookieContext): StoreOutcome {
    const parsed = parseSetCookie(line)
    if (!parsed) return { stored: false, name: '', rule: 'cookie-line-invalid' }
    const { name, value } = parsed
    if (!name && !value) return { stored: false, name, rule: 'cookie-line-invalid' }
    // a nameless cookie whose value looks like a prefixed name would be read back as one
    if (!name && /^__(secure|host)-/i.test(value)) return { stored: false, name, rule: 'cookie-prefix-nameless' }
    let expires: number | null = null
    let maxAgeSeen = false
    let domainAttr: string | null = null
    let pathAttr: string | null = null
    let secure = false
    let httpOnly = false
    let sameSite: SameSite = 'Default'
    for (const a of parsed.attributes) {
      const an = a.name.toLowerCase()
      if (an === 'expires' && !maxAgeSeen) {
        const t = parseCookieDate(a.value)
        if (t !== null) expires = t
      } else if (an === 'max-age') {
        if (!/^-?\d+$/.test(a.value)) continue
        const delta = Number(a.value)
        expires = delta <= 0 ? EARLIEST : ctx.now + delta * 1000
        maxAgeSeen = true
      } else if (an === 'domain') {
        if (!a.value) continue
        domainAttr = (a.value.startsWith('.') ? a.value.slice(1) : a.value).toLowerCase()
      } else if (an === 'path') {
        pathAttr = a.value && a.value.startsWith('/') ? a.value : null
      } else if (an === 'secure') secure = true
      else if (an === 'httponly') httpOnly = true
      else if (an === 'samesite') {
        const v = a.value.toLowerCase()
        sameSite = v === 'strict' ? 'Strict' : v === 'lax' ? 'Lax' : v === 'none' ? 'None' : 'Default'
      }
    }

    let domain: string
    let hostOnly: boolean
    if (domainAttr !== null) {
      const suffix = registrableDomain(domainAttr) === null && !/^\d/.test(domainAttr)
      if (suffix) {
        if (domainAttr === url.host) {
          domain = url.host
          hostOnly = true
        } else return { stored: false, name, rule: 'cookie-domain-public-suffix' }
      } else if (!domainMatch(url.host, domainAttr)) return { stored: false, name, rule: 'cookie-domain-mismatch' }
      else {
        domain = domainAttr
        hostOnly = false
      }
    } else {
      domain = url.host
      hostOnly = true
    }
    const path = pathAttr ?? defaultPath(url.path)

    if (secure && !isSecureScheme(url)) return { stored: false, name, rule: 'cookie-secure-needs-https' }
    if (!secure && !isSecureScheme(url) && cookies.some((c) => c.name === name && c.secure && (domainMatch(c.domain, domain) || domainMatch(domain, c.domain)) && pathMatch(path, c.path)))
      return { stored: false, name, rule: 'cookie-leave-secure-alone' }
    if (sameSite !== 'None' && !ctx.sameSite && !ctx.topLevelNavigation)
      return { stored: false, name, rule: 'cookie-samesite-set-cross-site' }
    if (sameSite === 'None' && !secure) return { stored: false, name, rule: 'cookie-samesite-none-needs-secure' }
    const lower = name.toLowerCase()
    if (lower.startsWith('__secure-') && !secure) return { stored: false, name, rule: 'cookie-prefix-secure' }
    if (lower.startsWith('__host-') && (!secure || !hostOnly || path !== '/')) return { stored: false, name, rule: 'cookie-prefix-host' }

    const old = cookies.find((c) => c.name === name && c.domain === domain && c.hostOnly === hostOnly && c.path === path)
    const cookie: Cookie = { name, value, domain, path, expires, hostOnly, secure, httpOnly, sameSite, creation: old ? old.creation : ctx.now, lastAccess: ctx.now }
    cookies = cookies.filter((c) => c !== old)
    if (expires !== null && expires <= ctx.now) {
      // an expiry in the past deletes the cookie (this is how a server removes one)
      return { stored: true, cookie, replaced: !!old }
    }
    cookies.push(cookie)
    evict(ctx.now)
    return { stored: true, cookie, replaced: !!old }
  }

  function evict(now: number) {
    purgeExpired(now)
    const byDomain = new Map<string, Cookie[]>()
    for (const c of cookies) {
      const k = registrableDomain(c.domain) ?? c.domain
      byDomain.set(k, [...(byDomain.get(k) ?? []), c])
    }
    for (const list of byDomain.values()) {
      if (list.length <= opts.perDomain) continue
      const drop = [...list].sort((a, b) => a.lastAccess - b.lastAccess).slice(0, list.length - opts.perDomain)
      cookies = cookies.filter((c) => !drop.includes(c))
    }
    if (cookies.length > opts.total) cookies = [...cookies].sort((a, b) => b.lastAccess - a.lastAccess).slice(0, opts.total)
  }

  /** the cookies a request to `url` carries, with the reason for each one left out. */
  function retrieve(url: Url, ctx: CookieContext): { header: string | null; sent: Cookie[]; left: { name: string; rule: string }[] } {
    purgeExpired(ctx.now)
    const sent: Cookie[] = []
    const left: { name: string; rule: string }[] = []
    const safe = ctx.method === 'GET' || ctx.method === 'HEAD' || ctx.method === 'OPTIONS' || ctx.method === 'TRACE'
    for (const c of cookies) {
      const hostOk = c.hostOnly ? url.host === c.domain : domainMatch(url.host, c.domain)
      if (!hostOk) continue
      if (!pathMatch(url.path, c.path)) continue
      if (c.secure && !isSecureScheme(url)) {
        left.push({ name: c.name, rule: 'cookie-send-secure-https-only' })
        continue
      }
      if (!ctx.sameSite) {
        const mode = c.sameSite === 'Default' ? (opts.laxByDefault ? 'Lax' : 'None') : c.sameSite
        if (mode === 'Strict') {
          left.push({ name: c.name, rule: 'cookie-send-samesite-strict' })
          continue
        }
        if (mode === 'Lax' && !(ctx.topLevelNavigation && safe)) {
          left.push({ name: c.name, rule: c.sameSite === 'Default' ? 'cookie-send-samesite-lax-default' : 'cookie-send-samesite-lax' })
          continue
        }
      }
      sent.push(c)
    }
    sent.sort((a, b) => b.path.length - a.path.length || a.creation - b.creation)
    for (const c of sent) c.lastAccess = ctx.now
    return { header: sent.length ? sent.map((c) => (c.name ? `${c.name}=${c.value}` : c.value)).join('; ') : null, sent, left }
  }

  return {
    store,
    retrieve,
    all: (now: number) => {
      purgeExpired(now)
      return cookies.map((c) => ({ ...c }))
    },
    clear: () => {
      cookies = []
    },
  }
}

export type CookieJar = ReturnType<typeof cookieJar>
