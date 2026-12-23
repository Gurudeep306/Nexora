const s = require('fs').readFileSync(0, 'utf8').trim();

function pal(i, j) {
  if (i >= j) return true;            // 0 or 1 letters
  if (s[i] !== s[j]) return false;    // the ends differ
  return pal(i + 1, j - 1);           // the middle decides
}

console.log(pal(0, s.length - 1) ? 'YES' : 'NO');
