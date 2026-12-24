#include <stdio.h>
#include <limits.h>

static long long t[4 * 200005], a[200005];       /* t[v] = minimum of node v's range */
static long long mn(long long x, long long y) { return x < y ? x : y; }

static void build(int v, int l, int r) {
    if (l == r) { t[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = mn(t[2 * v], t[2 * v + 1]);
}
static void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = x; return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = mn(t[2 * v], t[2 * v + 1]);
}
static long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return LLONG_MAX;       /* outside */
    if (ql <= l && r <= qr) return t[v];          /* fully inside */
    int m = (l + r) / 2;
    return mn(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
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
        else printf("%lld\n", query(1, 1, n, u, (int)v));
    }
    return 0;
}
