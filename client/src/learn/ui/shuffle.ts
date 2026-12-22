/** The same shuffle every time for one seed, and never the order it was given. */
export function hashShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    const j = Math.abs(h) % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  // never show it already solved
  if (out.every((x, i) => x === items[i]) && out.length > 1) out.push(out.shift()!)
  return out
}
