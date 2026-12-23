const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const g = new Map();
for (let i = 1; i <= n; i++) {
  const w = data[i];
  const key = [...w].sort().join('');
  if (!g.has(key)) g.set(key, []);
  g.get(key).push(w);
}
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const groups = [...g.values()].map((v) => v.sort(cmpStr));
groups.sort((a, b) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = cmpStr(a[i], b[i]); if (c) return c; }
  return a.length - b.length;
});
console.log(groups.length + '\n' + groups.map((v) => v.join(' ')).join('\n'));
