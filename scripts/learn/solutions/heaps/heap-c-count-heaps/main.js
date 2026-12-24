const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const MOD = 1000000007n;
const q = num();
const qs = [];
for (let i = 0; i < q; i++) qs.push(num());
const top = Math.max(...qs);
// Products of two residues reach 10^18, so factorials are kept as BigInt
const fact = new Array(top + 1), inv = new Array(top + 1);
fact[0] = 1n;
for (let i = 1; i <= top; i++) fact[i] = fact[i - 1] * BigInt(i) % MOD;
const power = (b, e) => {
    let r = 1n;
    for (b %= MOD; e > 0n; e >>= 1n, b = b * b % MOD) if (e & 1n) r = r * b % MOD;
    return r;
};
inv[top] = power(fact[top], MOD - 2n);
for (let i = top; i > 0; i--) inv[i - 1] = inv[i] * BigInt(i) % MOD;
const memo = new Map([[0, 1n], [1, 1n]]);
function leftSize(n) {
    const h = 31 - Math.clz32(n);                  // full rows above the last
    if (h === 0) return 0;
    const last = n - ((1 << h) - 1);               // nodes on the last row
    const half = 1 << (h - 1);
    return (half - 1) + Math.min(last, half);
}
function f(n) {
    if (!memo.has(n)) {
        const l = leftSize(n), r = n - 1 - l;
        memo.set(n, fact[n - 1] * inv[l] % MOD * inv[r] % MOD * f(l) % MOD * f(r) % MOD);
    }
    return memo.get(n);
}
console.log(qs.map(f).join('\n'));
