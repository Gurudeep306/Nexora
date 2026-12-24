#include <stdio.h>

static int n;
static long long fw[200005];                      /* Fenwick tree, 1-based */
static void add(int i, long long d) { for (; i <= n; i += i & -i) fw[i] += d; }
static long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

int main(void) {
    int q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 1; i <= n; i++) { long long x; scanf("%lld", &x); add(i, x); }
    while (q--) {
        int t, u;
        long long v;
        scanf("%d %d %lld", &t, &u, &v);
        if (t == 1) add(u, v);
        else printf("%lld\n", prefix((int)v) - prefix(u - 1));
    }
    return 0;
}
