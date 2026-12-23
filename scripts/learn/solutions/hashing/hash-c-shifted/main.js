const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const keyOf = (w) => { const d = w.charCodeAt(0) - 97; return [...w].map((c) => String.fromCharCode(97 + (c.charCodeAt(0) - 97 - d + 26) % 26)).join(''); };
const g = new Map();
for (let i = 1; i <= n; i++) {
  const k = keyOf(data[i]);
  if (!g.has(k)) g.set(k, []);
  g.get(k).push(data[i]);
}
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const groups = [...g.values()].map((v) => v.sort(cmpStr));
groups.sort((a, b) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = cmpStr(a[i], b[i]); if (c) return c; }
  return a.length - b.length;
});
console.log(groups.length + '\n' + groups.map((v) => v.join(' ')).join('\n'));
