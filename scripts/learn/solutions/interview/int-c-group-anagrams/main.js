const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const groups = new Map(); // sorted letters -> words
for (let i = 1; i <= n; i++) {
  const w = data[i];
  const key = [...w].sort().join('');
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(w);
}
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const gs = [...groups.values()].map((g) => g.sort(cmp));
gs.sort((x, y) => { // by first word (then the rest)
  for (let i = 0; i < Math.min(x.length, y.length); i++) { const c = cmp(x[i], y[i]); if (c) return c; }
  return x.length - y.length;
});
console.log([String(gs.length), ...gs.map((g) => g.join(' '))].join('\n'));
