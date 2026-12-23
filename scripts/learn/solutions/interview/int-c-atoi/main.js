const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const parse = (s) => {
  let i = 0;
  while (i < s.length && s[i] === ' ') i++; // 1. spaces
  let sign = 1;
  if (i < s.length && (s[i] === '+' || s[i] === '-')) sign = s[i++] === '-' ? -1 : 1; // 2. one sign
  let v = 0;
  while (i < s.length && s[i] >= '0' && s[i] <= '9') v = Math.min(v * 10 + (s.charCodeAt(i++) - 48), 2147483648); // 3. capped
  return Math.max(-2147483648, Math.min(2147483647, sign * v)) || 0; // 4. clamp (and -0 → 0)
};
const q = Number(lines[0]);
const out = [];
for (let k = 1; k <= q; k++) out.push(String(parse((lines[k] ?? '').replace(/\r$/, ''))));
console.log(out.join('\n'));
