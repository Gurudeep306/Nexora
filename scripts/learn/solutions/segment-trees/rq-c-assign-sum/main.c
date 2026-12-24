#include <stdio.h>

static long long sm[4 * 200005], val[4 * 200005], a[200005];   /* sum; the value it is set to */
static char has[4 * 200005];                      /* is a "set to val" tag pending? */
static void apply(int v, int len, long long x) { sm[v] = x * len; has[v] = 1; val[v] = x; }
static void push(int v, int l, int m, int r) {
    if (has[v]) { apply(2 * v, m - l + 1, val[v]); apply(2 * v + 1, r - m, val[v]); has[v] = 0; }
}
static void build(int v, int l, int r) {
    if (l == r) { sm[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
static void update(int v, int l, int r, int ql, int qr, long long x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1, x); return; }
    int m = (l + r) / 2;
    push(v, l, m, r);
    update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
static long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return sm[v];
    int m = (l + r) / 2;
    push(v, l, m, r);
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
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
