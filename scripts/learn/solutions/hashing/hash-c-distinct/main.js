const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
// values reach 10^18, beyond exact doubles: keep them as strings (no leading zeros, so equal values match)
console.log(new Set(data.slice(1, 1 + n)).size);
