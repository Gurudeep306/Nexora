#include <stdio.h>

static int n;
static long long fw[200005], a[200005];           /* Fenwick tree of b[i] = (-1)^(i+1) * a[i] */
static void add(int i, long long d) { for (; i <= n; i += i & -i) fw[i] += d; }
static long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }
static long long sgn(int i) { return i % 2 ? 1 : -1; }

int main(void) {
    int q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 1; i <= n; i++) { scanf("%lld", &a[i]); add(i, sgn(i) * a[i]); }
    while (q--) {
        int k, u;
        long long v;
        scanf("%d %d %lld", &k, &u, &v);
        if (k == 1) { add(u, sgn(u) * (v - a[u])); a[u] = v; }
        else printf("%lld\n", sgn(u) * (prefix((int)v) - prefix(u - 1)));   /* flip when l is even */
    }
    return 0;
}
