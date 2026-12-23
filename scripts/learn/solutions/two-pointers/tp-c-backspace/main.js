const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const nextLive = (s, p) => {
  let skip = 0;
  while (p >= 0) {
    if (s[p] === '#') skip++;
    else if (skip > 0) skip--;
    else break;
    p--;
  }
  return p;
};
let i = a.length - 1, j = b.length - 1, ok;
while (true) {
  i = nextLive(a, i);
  j = nextLive(b, j);
  if (i < 0 || j < 0) { ok = i < 0 && j < 0; break; }
  if (a[i] !== b[j]) { ok = false; break; }
  i--; j--;
}
console.log(ok ? 'YES' : 'NO');
