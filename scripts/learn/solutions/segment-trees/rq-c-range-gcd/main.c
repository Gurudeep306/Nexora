#include <stdio.h>
#include <stdlib.h>
static long long gcd(long long x, long long y) { while (y) { long long t = x % y; x = y; y = t; } return x; }
static long long comb(long long x, long long y) { return gcd(x, y); }

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int K = 1;
    while ((1 << K) <= n) K++;
    long long **st = malloc(K * sizeof *st);
    for (int k = 0; k < K; k++) st[k] = malloc((n - (1 << k) + 1) * sizeof **st);
    for (int i = 0; i < n; i++) scanf("%lld", &st[0][i]);
    for (int k = 1; k < K; k++)                   /* st[k][i] covers a[i .. i + 2^k - 1] */
        for (int i = 0; i + (1 << k) <= n; i++) st[k][i] = comb(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        l--, r--;
        int k = 31 - __builtin_clz(r - l + 1);
        long long x = st[k][l], y = st[k][r - (1 << k) + 1];   /* two blocks that cover l..r */
        printf("%lld\n", gcd(x, y));
    }
    for (int k = 0; k < K; k++) free(st[k]);
    free(st);
    return 0;
}
