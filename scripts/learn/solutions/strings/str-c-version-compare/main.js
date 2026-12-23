const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
const part = (s, i) => {
  let v = 0;
  while (i < s.length && s[i] !== '.') v = v * 10 + (s.charCodeAt(i++) - 48);
  return [v, i + 1];
};
let i = 0, j = 0, r = 0, x, y;
while ((i < a.length || j < b.length) && r === 0) {
  [x, i] = part(a, i);
  [y, j] = part(b, j);
  if (x !== y) r = x < y ? -1 : 1;
}
console.log(String(r));
