const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const begin = t[0], end = t[1];
const n = Number(t[2]);
const words = new Set(t.slice(3, 3 + n));

function solve() {
  if (!words.has(end)) return 0;
  const dist = new Map([[begin, 1]]); // counted in words, so the start is 1
  const q = [begin];
  for (let head = 0; head < q.length; head++) {
    const w = q[head];
    if (w === end) return dist.get(w);
    for (let i = 0; i < w.length; i++) {
      const pre = w.slice(0, i), post = w.slice(i + 1);
      for (let c = 97; c <= 122; c++) {
        const x = pre + String.fromCharCode(c) + post; // every one-letter change, then one lookup
        if (words.has(x) && !dist.has(x)) {
          dist.set(x, dist.get(w) + 1);
          q.push(x);
        }
      }
    }
  }
  return 0;
}

console.log(solve());
