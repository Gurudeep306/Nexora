const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const rev = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) rev[t[3 + 2 * i]].push(t[2 + 2 * i]); // u -> v becomes v -> u
const out = [];
for (let v = 1; v <= n; v++) {
  const a = rev[v].sort((x, y) => x - y);
  out.push([a.length, ...a].join(' '));
}
console.log(out.join('\n'));
