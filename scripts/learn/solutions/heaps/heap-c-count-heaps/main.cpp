#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007;

long long power(long long b, long long e) {
    long long r = 1;
    for (b %= MOD; e; e >>= 1, b = b * b % MOD)
        if (e & 1) r = r * b % MOD;
    return r;
}

vector<long long> fact, inv;
unordered_map<long long, long long> memo;

long long leftSize(long long n) {
    int h = 63 - __builtin_clzll(n);                 // full rows above the last
    long long last = n - ((1LL << h) - 1);           // nodes on the last row
    if (h == 0) return 0;
    long long half = 1LL << (h - 1);
    return (half - 1) + min(last, half);
}

long long f(long long n) {
    if (n <= 1) return 1;
    auto it = memo.find(n);
    if (it != memo.end()) return it->second;
    long long l = leftSize(n), r = n - 1 - l;
    long long v = fact[n - 1] * inv[l] % MOD * inv[r] % MOD * f(l) % MOD * f(r) % MOD;
    return memo[n] = v;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    vector<long long> qs(q);
    for (auto& x : qs) cin >> x;
    long long top = *max_element(qs.begin(), qs.end());
    fact.assign(top + 1, 1);
    inv.assign(top + 1, 1);
    for (long long i = 1; i <= top; i++) fact[i] = fact[i - 1] * i % MOD;
    inv[top] = power(fact[top], MOD - 2);
    for (long long i = top; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
    string out;
    for (long long n : qs) out += to_string(f(n)) + "\n";
    cout << out;
}
