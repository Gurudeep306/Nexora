const [s, p] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = s.length, m = p.length;
const out = [];
if (m <= n) {
  const need = new Int32Array(26), win = new Int32Array(26);
  for (let i = 0; i < m; i++) { need[p.charCodeAt(i) - 97]++; win[s.charCodeAt(i) - 97]++; }
  let diff = 0;
  for (let c = 0; c < 26; c++) if (need[c] !== win[c]) diff++; // letters whose counts disagree
  const change = (c, d) => { if (need[c] !== win[c]) diff--; win[c] += d; if (need[c] !== win[c]) diff++; };
  if (diff === 0) out.push(0);
  for (let i = m; i < n; i++) {
    change(s.charCodeAt(i) - 97, 1); // the new letter enters
    change(s.charCodeAt(i - m) - 97, -1); // the oldest letter leaves
    if (diff === 0) out.push(i - m + 1);
  }
}
console.log(out.length ? out.join(' ') : '-1');
