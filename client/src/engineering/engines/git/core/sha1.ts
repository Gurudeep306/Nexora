/*
  SHA-1 (FIPS 180-4, §6.1), written out so engine cores need no crypto API:
  Git names every object by the SHA-1 of its bytes, so the model's ids match
  real Git's. Integer arithmetic only (>>> 0 keeps words unsigned).
*/

const rotl = (x: number, n: number) => ((x << n) | (x >>> (32 - n))) >>> 0

/** the SHA-1 of some bytes, as 40 lower-case hex digits */
export function sha1(bytes: Uint8Array): string {
  const len = bytes.length
  // the message, a 1 bit, zeros, and the length in bits as a 64-bit big-endian number
  const total = Math.ceil((len + 9) / 64) * 64
  const m = new Uint8Array(total)
  m.set(bytes)
  m[len] = 0x80
  const bits = len * 8
  const hi = Math.floor(bits / 0x100000000)
  const lo = bits >>> 0
  m[total - 8] = (hi >>> 24) & 0xff
  m[total - 7] = (hi >>> 16) & 0xff
  m[total - 6] = (hi >>> 8) & 0xff
  m[total - 5] = hi & 0xff
  m[total - 4] = (lo >>> 24) & 0xff
  m[total - 3] = (lo >>> 16) & 0xff
  m[total - 2] = (lo >>> 8) & 0xff
  m[total - 1] = lo & 0xff
  let h0 = 0x67452301
  let h1 = 0xefcdab89
  let h2 = 0x98badcfe
  let h3 = 0x10325476
  let h4 = 0xc3d2e1f0
  const w = new Array<number>(80)
  for (let off = 0; off < total; off += 64) {
    for (let t = 0; t < 16; t++) w[t] = ((m[off + 4 * t] << 24) | (m[off + 4 * t + 1] << 16) | (m[off + 4 * t + 2] << 8) | m[off + 4 * t + 3]) >>> 0
    for (let t = 16; t < 80; t++) w[t] = rotl(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1)
    let a = h0
    let b = h1
    let c = h2
    let d = h3
    let e = h4
    for (let t = 0; t < 80; t++) {
      let f: number
      let k: number
      if (t < 20) {
        f = (b & c) | (~b & d)
        k = 0x5a827999
      } else if (t < 40) {
        f = b ^ c ^ d
        k = 0x6ed9eba1
      } else if (t < 60) {
        f = (b & c) | (b & d) | (c & d)
        k = 0x8f1bbcdc
      } else {
        f = b ^ c ^ d
        k = 0xca62c1d6
      }
      const temp = (rotl(a, 5) + (f >>> 0) + e + k + w[t]) >>> 0
      e = d
      d = c
      c = rotl(b, 30)
      b = a
      a = temp
    }
    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
  }
  return [h0, h1, h2, h3, h4].map((x) => x.toString(16).padStart(8, '0')).join('')
}

/** UTF-8 bytes of a string (the WHATWG encoder's output, without TextEncoder) */
export function utf8(s: string): Uint8Array {
  const out: number[] = []
  for (const ch of s) {
    let c = ch.codePointAt(0)!
    // a lone surrogate becomes U+FFFD, as TextEncoder does
    if (c >= 0xd800 && c <= 0xdfff) c = 0xfffd
    if (c < 0x80) out.push(c)
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63))
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
  }
  return Uint8Array.from(out)
}

export const hexToBytes = (hex: string) => Uint8Array.from({ length: hex.length / 2 }, (_, i) => parseInt(hex.slice(2 * i, 2 * i + 2), 16))

export function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}
