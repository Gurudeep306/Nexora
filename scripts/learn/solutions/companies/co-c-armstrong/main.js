const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const t = String(n), k = t.length; // digit count
let sum = 0; // at most 10 * 9^10, well below 2^53
for (const ch of t) sum += Number(ch) ** k;
console.log(sum === n ? 'YES' : 'NO');
