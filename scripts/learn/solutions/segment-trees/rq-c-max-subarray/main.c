#include <stdio.h>

typedef struct { long long sum, pre, suf, best; } Info;
static Info t[4 * 200005];
static long long a[200005];
static long long mx(long long x, long long y) { return x > y ? x : y; }
static Info leaf(long long x) { Info i = {x, x, x, x}; return i; }
static Info merge(Info L, Info R) {
    Info i = {L.sum + R.sum, mx(L.pre, L.sum + R.pre), mx(R.suf, R.sum + L.suf), mx(mx(L.best, R.best), L.suf + R.pre)};
    return i;
}
static void build(int v, int l, int r) {
    if (l == r) { t[v] = leaf(a[l]); return; }
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
static void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = leaf(x); return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
static Info query(int v, int l, int r, int ql, int qr) {   /* ql..qr overlaps l..r */
    if (ql <= l && r <= qr) return t[v];
    int m = (l + r) / 2;
    if (qr <= m) return query(2 * v, l, m, ql, qr);
    if (ql > m) return query(2 * v + 1, m + 1, r, ql, qr);
    return merge(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));   /* left before right */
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
        else printf("%lld\n", query(1, 1, n, u, (int)v).best);
    }
    return 0;
}
