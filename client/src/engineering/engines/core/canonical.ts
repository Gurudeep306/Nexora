/*
  Canonical JSON: the JSON Canonicalization Scheme, RFC 8785
  (https://www.rfc-editor.org/rfc/rfc8785), so the same run always gives the
  same bytes when it is stored, compared or signed (CONTRACTS.md C2).

  - Object members are sorted by their names' UTF-16 code units (RFC 8785
    §3.2.3); JavaScript's default string comparison does exactly that.
  - Numbers use ECMAScript's Number-to-String (§3.2.2.3), which is what
    JSON.stringify writes; -0 becomes 0. NaN and Infinity are not JSON and are
    refused.
  - Strings use JSON.stringify's escaping, which RFC 8785 §3.2.2.2 adopts.
  - No whitespace. Members whose value is undefined are left out (as JSON
    does); undefined in an array, functions, symbols and bigints are refused.
  - Uint8Array (HTTP bodies, C3) has no JSON form; it is written as
    {"$bytes":"<base64>"} so a run with bodies still has one canonical form.
*/

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

/** Standard base64 (RFC 4648 §4), padded. */
export function base64(bytes: Uint8Array): string {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0
    const n = (a << 16) | (b << 8) | c
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63]
    out += i + 1 < bytes.length ? B64[(n >> 6) & 63] : '='
    out += i + 2 < bytes.length ? B64[n & 63] : '='
  }
  return out
}

/** The RFC 8785 canonical JSON text of a value. */
export function canonical(value: unknown): string {
  return write(value, '$')
}

function write(v: unknown, path: string): string {
  if (v === null) return 'null'
  switch (typeof v) {
    case 'boolean':
      return v ? 'true' : 'false'
    case 'number':
      if (!Number.isFinite(v)) throw new TypeError(`canonical: ${path} is ${v}, which JSON cannot hold`)
      return Object.is(v, -0) ? '0' : JSON.stringify(v)
    case 'string':
      return JSON.stringify(v)
    case 'object':
      break
    default:
      throw new TypeError(`canonical: ${path} is a ${typeof v}, which JSON cannot hold`)
  }
  if (v instanceof Uint8Array) return `{"$bytes":${JSON.stringify(base64(v))}}`
  if (Array.isArray(v)) {
    return `[${v
      .map((item, i) => {
        if (item === undefined) throw new TypeError(`canonical: ${path}[${i}] is undefined`)
        return write(item, `${path}[${i}]`)
      })
      .join(',')}]`
  }
  const proto = Object.getPrototypeOf(v)
  if (proto !== Object.prototype && proto !== null) throw new TypeError(`canonical: ${path} is a ${proto?.constructor?.name ?? 'non-plain'} object`)
  const obj = v as Record<string, unknown>
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort()
  return `{${keys.map((k) => `${JSON.stringify(k)}:${write(obj[k], `${path}.${k}`)}`).join(',')}}`
}

/** UTF-8 bytes of the canonical form (what is hashed or signed). */
export function canonicalBytes(value: unknown): Uint8Array {
  return new TextEncoder().encode(canonical(value))
}
