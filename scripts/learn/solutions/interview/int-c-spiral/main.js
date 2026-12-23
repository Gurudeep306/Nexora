const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const R = Number(data[0]), C = Number(data[1]);
const at = (r, c) => data[2 + r * C + c];
const out = [];
let top = 0, bot = R - 1, lf = 0, rt = C - 1;
while (top <= bot && lf <= rt) {
  for (let c = lf; c <= rt; c++) out.push(at(top, c));
  for (let r = top + 1; r <= bot; r++) out.push(at(r, rt));
  if (top < bot) for (let c = rt - 1; c >= lf; c--) out.push(at(bot, c)); // not a single row
  if (lf < rt) for (let r = bot - 1; r > top; r--) out.push(at(r, lf)); // not a single column
  top++; bot--; lf++; rt--;
}
console.log(out.join(' '));
