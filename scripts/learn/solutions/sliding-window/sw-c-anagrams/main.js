const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = data[0], p = data[1];
const n = s.length, m = p.length;
const need = new Array(26).fill(0), have = new Array(26).fill(0);
for (let i = 0; i < m; i++) need[p.charCodeAt(i) - 97]++;
let ok = 0;
for (let c = 0; c < 26; c++) if (need[c] === 0) ok++;
const change = (c, d) => {
  if (have[c] === need[c]) ok--;
  have[c] += d;
  if (have[c] === need[c]) ok++;
};
const out = [];
for (let r = 0; r < n; r++) {
  change(s.charCodeAt(r) - 97, 1);
  if (r >= m) change(s.charCodeAt(r - m) - 97, -1);
  if (r >= m - 1 && ok === 26) out.push(r - m + 1);
}
console.log(out.length ? out.length + '\n' + out.join(' ') : '0');
