#include <stdio.h>
#include <limits.h>

static long long mn[4 * 200005], a[200005];       /* minimum of node v's range */
static int ct[4 * 200005];                        /* how many times it occurs there */
static long long qm;
static int qc;

static void pull(int v) {
    long long x = mn[2 * v], y = mn[2 * v + 1];
    if (x < y) { mn[v] = x; ct[v] = ct[2 * v]; }
    else if (y < x) { mn[v] = y; ct[v] = ct[2 * v + 1]; }
    else { mn[v] = x; ct[v] = ct[2 * v] + ct[2 * v + 1]; }
}
static void build(int v, int l, int r) {
    if (l == r) { mn[v] = a[l]; ct[v] = 1; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    pull(v);
}
static void update(int v, int l, int r, int i, long long x) {
    if (l == r) { mn[v] = x; ct[v] = 1; return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    pull(v);
}
static void query(int v, int l, int r, int ql, int qr) {   /* merges the parts into (qm, qc) */
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) {
        if (mn[v] < qm) { qm = mn[v]; qc = ct[v]; } else if (mn[v] == qm) qc += ct[v];
        return;
    }
    int m = (l + r) / 2;
    query(2 * v, l, m, ql, qr); query(2 * v + 1, m + 1, r, ql, qr);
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
        else { qm = LLONG_MAX; qc = 0; query(1, 1, n, u, (int)v); printf("%lld %d\n", qm, qc); }
    }
    return 0;
}
