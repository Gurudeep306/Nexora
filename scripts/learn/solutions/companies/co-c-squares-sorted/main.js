const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const out = new Array(n);
let lo = 0, hi = n - 1;
for (let k = n - 1; k >= 0; k--) { // fill from the back; squares <= 10^14 are exact
  if (Math.abs(a[lo]) > Math.abs(a[hi])) { out[k] = a[lo] * a[lo]; lo++; }
  else { out[k] = a[hi] * a[hi]; hi--; } // the bigger end square goes last
}
console.log(out.join(' '));
