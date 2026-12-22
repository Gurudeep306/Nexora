const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([data[1 + 2 * i], data[2 + 2 * i]]);
iv.sort((x, y) => x[0] - y[0] || x[1] - y[1]); // by start, then end
const out = [];
for (const [l, r] of iv) {
  if (out.length && l <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], r); // joins the last block
  else out.push([l, r]);
}
console.log([String(out.length), ...out.map(([l, r]) => `${l} ${r}`)].join('\n'));
