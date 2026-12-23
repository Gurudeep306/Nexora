const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const all = [];
for (let i = 0; i < n; i++) all.push([data[1 + 2 * i], data[2 + 2 * i]]);
all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const p = [], cnt = [];                     // distinct spots and the posts at each
for (const q of all) {
  const last = p[p.length - 1];
  if (!last || last[0] !== q[0] || last[1] !== q[1]) { p.push(q); cnt.push(0); }
  cnt[cnt.length - 1]++;
}
const m = p.length;
if (m <= 2 || p.every((q) => orient(p[0], p[m - 1], q) === 0)) {
  console.log(String(n));                   // all on one line: every post touches the fence
} else {
  const on = new Array(m).fill(false);
  for (let pass = 0; pass < 2; pass++) {    // lower chain, then upper chain
    const h = [];
    for (let s = 0; s < m; s++) {
      const i = pass === 0 ? s : m - 1 - s;
      while (h.length >= 2 && orient(p[h[h.length - 2]], p[h[h.length - 1]], p[i]) < 0) h.pop();   // right turn only
      h.push(i);
    }
    for (const i of h) on[i] = true;
  }
  let total = 0;
  for (let i = 0; i < m; i++) if (on[i]) total += cnt[i];
  console.log(String(total));
}
