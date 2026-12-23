const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(v[0]), k = Number(v[1]) % n;
const a = v.slice(2, 2 + n);
const rev = (i, j) => { while (i < j) { const t = a[i]; a[i++] = a[j]; a[j--] = t; } };
rev(0, n - 1);
rev(0, k - 1);
rev(k, n - 1);
console.log(a.join(' '));
