/*
  An HTTP/1.1 request read from text, as a server's HTTP/1.1 layer reads it
  before any application code sees it (RFC 9112). The Browser model's `raw`
  action uses it: the learner types a message, like a terminal tool would
  send it, and the site's connection layer either hands a request to the
  site or answers on its own (as Node's http server does for a request with
  no Host, before Express runs).

    line ends          CRLF, or a bare LF (a recipient MAY accept it, §2.2);
                       empty lines before the request line are ignored (§2.2)
    request line       method SP request-target SP HTTP-version (§3), else 400;
                       a version other than 1.x gets 505 (RFC 9110 §15.6.6)
    field lines        name ":" OWS value OWS (§5); whitespace before the colon
                       or a folded line is refused with 400 (§5.1, §5.2)
    Host               exactly one in HTTP/1.1, else 400 (§3.2)
    content length     Transfer-Encoding with Content-Length: 400 (§6.3 item 3);
                       chunked last: read in chunks (§7.1); another coding: 501
                       (§6.1); Content-Length: that many bytes (§6.3 item 6);
                       neither: no content (§6.3 item 7). Fewer bytes than
                       promised, or no empty line at all: the server waits for
                       the rest and gives up (408, RFC 9110 §15.5.9). Bytes past
                       the end belong to the next request on the connection.

  Lengths are bytes of UTF-8. Pure: no events, no clock.
*/

export type Field = [string, string]

export interface H1Request {
  method: string
  target: string
  version: string
  headers: Field[]
  body: Uint8Array
  /** bytes after this message's end: the next request on the connection (§6.3) */
  extra: string
}

export interface H1Reject {
  status: 400 | 408 | 501 | 505
  /** the rule in content/engineering/rules.json */
  rule: 'h1-request-line' | 'h1-version' | 'h1-field-line' | 'h1-host' | 'h1-length' | 'h1-transfer-coding' | 'h1-incomplete'
  /** what was wrong, as a short code; the words are eng.event.http.reject in i18n/en.json */
  why: H1Why
  /** the piece of the message that was wrong, when there is one */
  text?: string
  /** for an incomplete body: the bytes promised and the bytes that came */
  promised?: number
  got?: number
}

export type H1Why =
  | 'words' | 'method' | 'versionForm' | 'version' | 'target'
  | 'folded' | 'noColon' | 'spaceBeforeColon' | 'fieldName'
  | 'hostMany' | 'hostNone' | 'noEnd'
  | 'teAndCl' | 'chunkedLast' | 'coding' | 'noLastChunk' | 'chunkSize' | 'chunkOverrun' | 'clMany' | 'clNumber' | 'short'

/** What could be read, even from a message that was refused (the message view shows it as typed). */
export interface H1Parts {
  start: string
  fields: Field[]
  content: string
}

export type H1Result = ({ ok: true; request: H1Request } | ({ ok: false } & H1Reject)) & { parts: H1Parts }

const TOKEN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/
const enc = new TextEncoder()
const dec = new TextDecoder()

/** Splits text into lines at CRLF or LF; returns each line and where the next one starts (in bytes). */
function lines(bytes: Uint8Array): { lines: string[]; bodyAt: number | null } {
  const out: string[] = []
  let start = 0
  let sawStart = false
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] !== 10) continue
    const end = i > start && bytes[i - 1] === 13 ? i - 1 : i
    const line = dec.decode(bytes.subarray(start, end))
    start = i + 1
    if (!sawStart && line === '') continue
    if (sawStart && line === '') return { lines: out, bodyAt: start }
    sawStart = true
    out.push(line)
  }
  if (start < bytes.length) out.push(dec.decode(bytes.subarray(start)))
  return { lines: out, bodyAt: null }
}

function reject(status: H1Reject['status'], rule: H1Reject['rule'], why: H1Why, parts: H1Parts, more: Pick<H1Reject, 'text' | 'promised' | 'got'> = {}): H1Result {
  return { ok: false, status, rule, why, ...more, parts }
}

/** Reads chunked content (§7.1); null when it does not end (more is still to come). */
function unchunk(bytes: Uint8Array): { body: Uint8Array; used: number } | { error: 'size' | 'overrun'; text: string } | null {
  const parts: Uint8Array[] = []
  let at = 0
  const readLine = (): string | null => {
    for (let i = at; i < bytes.length; i++)
      if (bytes[i] === 10) {
        const end = i > at && bytes[i - 1] === 13 ? i - 1 : i
        const s = dec.decode(bytes.subarray(at, end))
        at = i + 1
        return s
      }
    return null
  }
  for (;;) {
    const sizeLine = readLine()
    if (sizeLine === null) return null
    const hex = sizeLine.split(';')[0].trim()
    if (!/^[0-9A-Fa-f]+$/.test(hex)) return { error: 'size', text: sizeLine }
    const size = parseInt(hex, 16)
    if (size === 0) {
      // trailer fields, then the empty line
      for (;;) {
        const t = readLine()
        if (t === null) return null
        if (t === '') break
      }
      const total = parts.reduce((n, p) => n + p.length, 0)
      const body = new Uint8Array(total)
      let o = 0
      for (const p of parts) {
        body.set(p, o)
        o += p.length
      }
      return { body, used: at }
    }
    if (at + size > bytes.length) return null
    parts.push(bytes.subarray(at, at + size))
    at += size
    const end = readLine()
    if (end === null) return null
    if (end !== '') return { error: 'overrun', text: end }
  }
}

export function parseRequest(text: string): H1Result {
  const bytes = enc.encode(text)
  const { lines: ls, bodyAt } = lines(bytes)
  const start = ls[0] ?? ''
  const fieldLines = ls.slice(1)
  const loose: Field[] = fieldLines.map((l) => {
    const c = l.indexOf(':')
    return c < 0 ? [l, ''] : [l.slice(0, c), l.slice(c + 1).trim()]
  })
  const after = bodyAt === null ? '' : dec.decode(bytes.subarray(bodyAt))
  const parts: H1Parts = { start, fields: loose, content: after }

  // the request line (§3)
  const words = start.split(' ')
  if (words.length !== 3 || words.some((w) => w === '')) return reject(400, 'h1-request-line', 'words', parts, { text: start })
  const [method, target, version] = words
  if (!TOKEN.test(method)) return reject(400, 'h1-request-line', 'method', parts, { text: method })
  const m = /^HTTP\/(\d)\.(\d)$/.exec(version)
  if (!m) return reject(400, 'h1-request-line', 'versionForm', parts, { text: version })
  if (m[1] !== '1') return reject(505, 'h1-version', 'version', parts, { text: version })
  const formOk = target.startsWith('/') || /^https?:\/\/[^/?#\s]+/i.test(target) || (target === '*' && method === 'OPTIONS')
  if (!formOk) return reject(400, 'h1-request-line', 'target', parts, { text: target })

  // the field lines (§5)
  const headers: Field[] = []
  for (const l of fieldLines) {
    if (/^[ \t]/.test(l)) return reject(400, 'h1-field-line', 'folded', parts, { text: l })
    const c = l.indexOf(':')
    if (c < 0) return reject(400, 'h1-field-line', 'noColon', parts, { text: l })
    const name = l.slice(0, c)
    if (/[ \t]$/.test(name)) return reject(400, 'h1-field-line', 'spaceBeforeColon', parts, { text: l })
    if (!TOKEN.test(name)) return reject(400, 'h1-field-line', 'fieldName', parts, { text: name })
    headers.push([name, l.slice(c + 1).replace(/^[ \t]+|[ \t]+$/g, '')])
  }
  const all = (n: string) => headers.filter(([k]) => k.toLowerCase() === n).map(([, v]) => v)

  // Host (§3.2)
  const hosts = all('host')
  if (version === 'HTTP/1.1' && hosts.length !== 1)
    return reject(400, 'h1-host', hosts.length ? 'hostMany' : 'hostNone', parts)

  if (bodyAt === null) return reject(408, 'h1-incomplete', 'noEnd', parts)
  const rest = bytes.subarray(bodyAt)

  // the content's length (§6.3)
  const te = all('transfer-encoding')
  const cl = all('content-length')
  if (te.length && cl.length) return reject(400, 'h1-length', 'teAndCl', parts)
  if (te.length) {
    const codings = te.join(',').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
    if (codings[codings.length - 1] !== 'chunked') return reject(400, 'h1-length', 'chunkedLast', parts, { text: te.join(', ') })
    if (codings.length > 1) return reject(501, 'h1-transfer-coding', 'coding', parts, { text: codings[0] })
    const got = unchunk(rest)
    if (got === null) return reject(408, 'h1-incomplete', 'noLastChunk', parts)
    if ('error' in got) return reject(400, 'h1-length', got.error === 'size' ? 'chunkSize' : 'chunkOverrun', parts, { text: got.text })
    return { ok: true, request: { method, target, version, headers, body: got.body, extra: dec.decode(rest.subarray(got.used)) }, parts: { ...parts, content: dec.decode(got.body) } }
  }
  let length = 0
  if (cl.length) {
    const values = new Set(cl.join(',').split(',').map((s) => s.trim()))
    if (values.size !== 1) return reject(400, 'h1-length', 'clMany', parts)
    const v = [...values][0]
    if (!/^\d+$/.test(v)) return reject(400, 'h1-length', 'clNumber', parts, { text: v })
    length = Number(v)
  }
  if (rest.length < length)
    return reject(408, 'h1-incomplete', 'short', parts, { promised: length, got: rest.length })
  const body = rest.slice(0, length)
  return { ok: true, request: { method, target, version, headers, body, extra: dec.decode(rest.subarray(length)) }, parts: { ...parts, content: dec.decode(body) } }
}
