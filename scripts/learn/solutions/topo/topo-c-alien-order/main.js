const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const k = Number(t[0]);
const words = t.slice(1, 1 + k);
const present = new Array(26).fill(false);
const adj = Array.from({ length: 26 }, () => new Array(26).fill(false));
let bad = false;
for (const w of words) for (const ch of w) present[ch.charCodeAt(0) - 97] = true;
for (let i = 0; i + 1 < k; i++) {
  const a = words[i], b = words[i + 1];
  const len = Math.min(a.length, b.length);
  let j = 0;
  while (j < len && a[j] === b[j]) j++;
  if (j < len) adj[a.charCodeAt(j) - 97][b.charCodeAt(j) - 97] = true; // the first difference
  else if (a.length > b.length) bad = true; // "abc" before "ab"
}
const ind = new Array(26).fill(0);
for (let x = 0; x < 26; x++) for (let y = 0; y < 26; y++) if (adj[x][y]) ind[y]++;
const done = new Array(26).fill(false);
let out = '', total = 0;
for (let x = 0; x < 26; x++) if (present[x]) total++;
for (;;) {
  let pick = -1; // the smallest free letter (26 letters, so a scan is enough)
  for (let x = 0; x < 26; x++) if (present[x] && !done[x] && ind[x] === 0) { pick = x; break; }
  if (pick < 0) break;
  done[pick] = true;
  out += String.fromCharCode(97 + pick);
  for (let y = 0; y < 26; y++) if (adj[pick][y]) ind[y]--;
}
console.log(bad || out.length < total ? 'IMPOSSIBLE' : out);
