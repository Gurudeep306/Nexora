#include <stdio.h>
#include <limits.h>

static long long mn[4 * 200005], lz[4 * 200005], a[200005];   /* minimum; add the children owe */
static long long mini(long long x, long long y) { return x < y ? x : y; }
static void apply(int v, long long x) { mn[v] += x; lz[v] += x; }
static void push(int v) { if (lz[v]) { apply(2 * v, lz[v]); apply(2 * v + 1, lz[v]); lz[v] = 0; } }

static void build(int v, int l, int r) {
    if (l == r) { mn[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    mn[v] = mini(mn[2 * v], mn[2 * v + 1]);
}
static void update(int v, int l, int r, int ql, int qr, long long x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, x); return; }   /* the whole node shifts by x */
    push(v);
    int m = (l + r) / 2;
    update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
    mn[v] = mini(mn[2 * v], mn[2 * v + 1]);
}
static long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return LLONG_MAX;
    if (ql <= l && r <= qr) return mn[v];
    push(v);
    int m = (l + r) / 2;
    return mini(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld", &a[i]);
    build(1, 1, n);
    while (q--) {
        int k, l, r;
        scanf("%d %d %d", &k, &l, &r);
        if (k == 1) { long long x; scanf("%lld", &x); update(1, 1, n, l, r, x); }
        else printf("%lld\n", query(1, 1, n, l, r));
    }
    return 0;
}
