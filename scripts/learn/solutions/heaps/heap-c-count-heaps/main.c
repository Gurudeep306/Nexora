#include <stdio.h>
#include <stdlib.h>
#define MOD 1000000007LL

static long long fact[1000005], inv[1000005];
static long long memo_n[128], memo_v[128];
static int memo_len = 0;

static long long power(long long b, long long e) {
    long long r = 1;
    for (b %= MOD; e; e >>= 1, b = b * b % MOD)
        if (e & 1) r = r * b % MOD;
    return r;
}

static long long left_size(long long n) {
    int h = 63 - __builtin_clzll((unsigned long long)n);   /* full rows above the last */
    if (h == 0) return 0;
    long long last = n - ((1LL << h) - 1);                 /* nodes on the last row */
    long long half = 1LL << (h - 1);
    return (half - 1) + (last < half ? last : half);
}

static long long f(long long n) {
    if (n <= 1) return 1;
    for (int i = 0; i < memo_len; i++)                     /* one query touches about 2 log n sizes */
        if (memo_n[i] == n) return memo_v[i];
    long long l = left_size(n), r = n - 1 - l;
    long long v = fact[n - 1] * inv[l] % MOD * inv[r] % MOD * f(l) % MOD * f(r) % MOD;
    if (memo_len < 128) { memo_n[memo_len] = n; memo_v[memo_len] = v; memo_len++; }
    return v;
}

int main(void) {
    int q;
    if (scanf("%d", &q) != 1) return 0;
    long long *qs = malloc(sizeof(long long) * q);
    long long top = 1;
    for (int i = 0; i < q; i++) { scanf("%lld", &qs[i]); if (qs[i] > top) top = qs[i]; }
    fact[0] = 1;
    for (long long i = 1; i <= top; i++) fact[i] = fact[i - 1] * i % MOD;
    inv[top] = power(fact[top], MOD - 2);
    for (long long i = top; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
    for (int i = 0; i < q; i++) {
        memo_len = 0;                                      /* a fresh memo per query keeps it tiny */
        printf("%lld\n", f(qs[i]));
    }
    free(qs);
    return 0;
}
