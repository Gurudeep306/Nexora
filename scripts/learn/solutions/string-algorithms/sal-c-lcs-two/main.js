const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = data[0];

// Suffix array by prefix doubling with counting sort (cyclic shifts of s + '$').
function suffixArray(str) {
  const n = str.length + 1;
  const s = new Int32Array(n);
  for (let i = 0; i < n - 1; i++) s[i] = str.charCodeAt(i);
  s[n - 1] = 36;                                   // '$', smaller than every letter
  let p = new Int32Array(n), c = new Int32Array(n), pn = new Int32Array(n), cn = new Int32Array(n);
  const cnt = new Int32Array(Math.max(256, n));
  for (let i = 0; i < n; i++) cnt[s[i]]++;
  for (let i = 1; i < 256; i++) cnt[i] += cnt[i - 1];
  for (let i = 0; i < n; i++) p[--cnt[s[i]]] = i;
  let classes = 1;
  for (let i = 1; i < n; i++) {
    if (s[p[i]] !== s[p[i - 1]]) classes++;
    c[p[i]] = classes - 1;
  }
  for (let h = 1; h < n; h <<= 1) {
    for (let i = 0; i < n; i++) pn[i] = (p[i] - h + n) % n;   // already sorted by the second half
    cnt.fill(0, 0, classes);
    for (let i = 0; i < n; i++) cnt[c[pn[i]]]++;
    for (let i = 1; i < classes; i++) cnt[i] += cnt[i - 1];
    for (let i = n - 1; i >= 0; i--) p[--cnt[c[pn[i]]]] = pn[i];   // stable by the first half
    cn[p[0]] = 0;
    classes = 1;
    for (let i = 1; i < n; i++) {
      if (c[p[i]] !== c[p[i - 1]] || c[(p[i] + h) % n] !== c[(p[i - 1] + h) % n]) classes++;
      cn[p[i]] = classes - 1;
    }
    [c, cn] = [cn, c];
    if (classes === n) break;
  }
  return p.subarray(1);                            // drop the suffix "$"
}

// Kasai: lcp[r] = common prefix of the suffixes at sorted positions r-1 and r.
function lcpArray(s, sa) {
  const n = s.length, rank = new Int32Array(n), lcp = new Int32Array(n);
  for (let r = 0; r < n; r++) rank[sa[r]] = r;
  for (let i = 0, h = 0; i < n; i++) {
    if (rank[i] === 0) { h = 0; continue; }
    const j = sa[rank[i] - 1];
    while (i + h < n && j + h < n && s.charCodeAt(i + h) === s.charCodeAt(j + h)) h++;
    lcp[rank[i]] = h;
    if (h > 0) h--;
  }
  return lcp;
}

const n = s.length, t = s + '{' + data[1];   // '{' sorts after every letter and occurs once
const sa = suffixArray(t), lcp = lcpArray(t, sa);
let best = 0;
for (let r = 1; r < t.length; r++)
  if ((sa[r] < n) !== (sa[r - 1] < n)) best = Math.max(best, lcp[r]);   // neighbours from different strings
console.log(String(best));
