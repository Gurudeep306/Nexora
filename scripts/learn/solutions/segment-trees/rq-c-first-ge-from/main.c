#include <stdio.h>

static long long t[4 * 200005], a[200005];        /* maximum of each node's range */
static long long mx(long long x, long long y) { return x > y ? x : y; }

static void build(int v, int lo, int hi) {
    if (lo == hi) { t[v] = a[lo]; return; }
    int m = (lo + hi) / 2;
    build(2 * v, lo, m); build(2 * v + 1, m + 1, hi);
    t[v] = mx(t[2 * v], t[2 * v + 1]);
}
static void update(int v, int lo, int hi, int i, long long x) {
    if (lo == hi) { t[v] = x; return; }
    int m = (lo + hi) / 2;
    if (i <= m) update(2 * v, lo, m, i, x); else update(2 * v + 1, m + 1, hi, i, x);
    t[v] = mx(t[2 * v], t[2 * v + 1]);
}
static int find(int v, int lo, int hi, int l, long long x) {   /* smallest i >= l in lo..hi with a[i] >= x */
    if (hi < l || t[v] < x) return -1;            /* nothing here can qualify */
    if (lo == hi) return lo;
    int m = (lo + hi) / 2;
    int r = find(2 * v, lo, m, l, x);             /* left first: positions in order */
    return r != -1 ? r : find(2 * v + 1, m + 1, hi, l, x);
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld", &a[i]);
    build(1, 1, n);
    while (q--) {
        int k, u;
        long long v;
        scanf("%d %d %lld", &k, &u, &v);
        if (k == 1) update(1, 1, n, u, v);
        else printf("%d\n", find(1, 1, n, u, v));
    }
    return 0;
}
