const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const N = 1000000;
const composite = new Uint8Array(N + 1);
composite[0] = composite[1] = 1;
for (let p = 2; p * p <= N; p++) if (!composite[p]) for (let x = p * p; x <= N; x += p) composite[x] = 1; // cross out multiples
const pi = new Int32Array(N + 1);
for (let x = 1; x <= N; x++) pi[x] = pi[x - 1] + (composite[x] ? 0 : 1); // primes <= x
const q = data[0], out = [];
for (let i = 0; i < q; i++) out.push(pi[data[2 + 2 * i]] - pi[data[1 + 2 * i] - 1]);
console.log(out.join('\n'));
