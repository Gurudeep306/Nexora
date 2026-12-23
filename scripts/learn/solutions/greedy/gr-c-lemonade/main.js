const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let five = 0, ten = 0, ok = true;
for (let i = 1; i <= n && ok; i++) {
  const x = v[i];
  if (x === 5) five++;
  else if (x === 10) {
    if (five === 0) ok = false; else { five--; ten++; }
  } else {                          // a 20: prefer 10 + 5
    if (ten > 0 && five > 0) { ten--; five--; }
    else if (five >= 3) five -= 3;
    else ok = false;
  }
}
console.log(ok ? 'YES' : 'NO');
