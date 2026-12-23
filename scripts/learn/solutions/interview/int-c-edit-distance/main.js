const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const m = b.length;
let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
for (let j = 0; j <= m; j++) prev[j] = j; // "" -> first j letters: j inserts
for (let i = 1; i <= a.length; i++) {
  cur[0] = i; // first i letters -> "": i deletes
  for (let j = 1; j <= m; j++) {
    if (a[i - 1] === b[j - 1]) cur[j] = prev[j - 1]; // last letters match: free
    else cur[j] = 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]); // replace, delete, insert
  }
  [prev, cur] = [cur, prev];
}
console.log(String(prev[m]));
